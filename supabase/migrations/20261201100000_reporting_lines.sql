-- Reporting lines beyond sales teams (Vicky, 2026-12-01): the Sales and Marketing Directors may
-- report to the Managing Director, and other non-sales staff to someone in Purchasing. Leave of a
-- person who reports to Purchasing goes to that lead, then the MD, so the lead may read it.
-- Nobody loses access and no saved reporting line changes.
create or replace function public.check_reports_to()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  lead_role text;
begin
  if new.reports_to is null then
    return new;
  end if;
  select job_role into lead_role from public.profiles where id = new.reports_to;
  if lead_role in ('director', 'bd')
    or (lead_role = 'md' and new.job_role in ('director', 'bd'))
    or (lead_role = 'support' and new.job_role not in ('md', 'director', 'bd', 'sales'))
  then
    return new;
  end if;
  raise exception 'This person cannot report to the one chosen.'
    using errcode = 'check_violation';
end;
$$;

create or replace function public.add_leave_approval_steps()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  applicant public.profiles;
  lead public.profiles;
begin
  select * into applicant from public.profiles where id = new.person_id;
  select * into lead from public.profiles where id = applicant.reports_to and active;

  if lead.id is not null
    and (applicant.job_role = 'sales'
      or (lead.job_role = 'support'
        and applicant.job_role not in ('md', 'director', 'bd')))
  then
    insert into public.leave_approval_steps (request_id, position, approver_id)
    values (new.id, 1, lead.id);
    insert into public.leave_approval_steps (request_id, position, approver_role)
    values (new.id, 2, 'md');
  elsif applicant.job_role in ('bd', 'site') then
    insert into public.leave_approval_steps (request_id, position, approver_role)
    values (new.id, 1, 'director'), (new.id, 2, 'md');
  elsif applicant.job_role = 'md' then
    insert into public.leave_approval_steps (request_id, position, approver_role)
    values (new.id, 1, 'director');
  else
    insert into public.leave_approval_steps (request_id, position, approver_role)
    values (new.id, 1, 'md');
  end if;
  return null;
end;
$$;

-- Whether the caller is named on one of the request's approval steps.
create function public.is_leave_approver(leave_request uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.leave_approval_steps s
    where s.request_id = leave_request and s.approver_id = (select auth.uid())
  );
$$;

revoke execute on function public.is_leave_approver(uuid) from public, anon;
grant execute on function public.is_leave_approver(uuid) to authenticated;

create policy "leave requests: the named approver reads"
  on public.leave_requests for select
  to authenticated
  using (public.is_leave_approver(id));

create or replace function public.can_see_leave(leave_request uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.leave_requests r
    where r.id = leave_request
      and (
        r.person_id = (select auth.uid())
        or public.has_job_role('md', 'director', 'accounts')
        or public.in_my_team(r.person_id)
        or public.is_leave_approver(r.id)
      )
  );
$$;

-- Whether this person reports to the caller, who is in Purchasing.
create function public.reports_to_me_in_purchasing(person uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.has_job_role('support') and exists (
    select 1 from public.profiles p
    where p.id = person and p.reports_to = (select auth.uid())
  );
$$;

revoke execute on function public.reports_to_me_in_purchasing(uuid) from public, anon;
grant execute on function public.reports_to_me_in_purchasing(uuid) to authenticated;

-- The lead's balance view for the people whose leave they approve.
create policy "leave entitlements: purchasing lead reads"
  on public.leave_entitlements for select
  to authenticated
  using (public.reports_to_me_in_purchasing(profile_id));

create or replace function public.leave_people()
returns table (id uuid, job_role text, joined_on date, reports_to uuid)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.job_role, p.joined_on, p.reports_to
  from public.profiles p
  where p.active
    and public.is_active()
    and (
      p.id = (select auth.uid())
      or public.has_job_role('md', 'director', 'accounts')
      or public.in_my_team(p.id)
      or public.reports_to_me_in_purchasing(p.id)
    );
$$;

-- The caller's own lead's job role, which staff cannot read from the lead's profile; the Leave
-- page needs it to say who approves.
create function public.my_lead_job_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select lead.job_role
  from public.profiles me
  join public.profiles lead on lead.id = me.reports_to and lead.active
  where me.id = (select auth.uid());
$$;

revoke execute on function public.my_lead_job_role() from public, anon;
grant execute on function public.my_lead_job_role() to authenticated;
