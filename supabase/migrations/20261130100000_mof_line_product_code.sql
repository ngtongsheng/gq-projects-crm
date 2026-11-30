-- Product code (our SKU, e.g. C5-205-300) on each MOF product line, beside the product type.
-- Saved lines keep their text as the type and start with no code. save_mof and import_mofs are as
-- before, except that they write the code.
alter table public.mof_lines
  add column product_code text
  check (product_code is null or (product_code = btrim(product_code) and product_code <> ''));

grant insert (product_code) on table public.mof_lines to authenticated;
grant update (product_code) on table public.mof_lines to authenticated;

create or replace function public.save_mof(
  mof_id uuid,
  mof jsonb,
  lines jsonb,
  reason text,
  cost numeric,
  changes jsonb default '[]'::jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  posted public.mofs;
  saved public.mofs;
  mid uuid := save_mof.mof_id;
  why text := nullif(btrim(coalesce(save_mof.reason, '')), '');
begin
  posted := jsonb_populate_record(null::public.mofs, save_mof.mof);

  if mid is null then
    if coalesce(posted.vo_amount, 0) <> 0 then
      raise exception 'Add variation orders on the MOF''s VO list.' using errcode = '22023';
    end if;

    insert into public.mofs (mof_no, loa_date, salesperson_id, second_salesperson_id,
      project_id, company_name, project_name, loa_no, quote_no, site_address,
      site_contact_name, site_contact_mobile, office_pic_id, customer_contact,
      accounts_contact, customer_name, customer_mobile, accounts_name, accounts_mobile,
      accounts_email, scope, installer_name, contract_sum, retention_pct,
      invoice_no, invoice_date, commission_type, delivery_date, stage, latest_update,
      payment_checked, approvals_in_writing, artwork_signed_off, dos_pre_approved)
    values (posted.mof_no, posted.loa_date, posted.salesperson_id,
      posted.second_salesperson_id, posted.project_id, posted.company_name,
      posted.project_name, posted.loa_no, posted.quote_no, posted.site_address,
      posted.site_contact_name, posted.site_contact_mobile, posted.office_pic_id,
      posted.customer_contact, posted.accounts_contact, posted.customer_name,
      posted.customer_mobile, posted.accounts_name, posted.accounts_mobile,
      posted.accounts_email, posted.scope, posted.installer_name,
      posted.contract_sum, posted.retention_pct, posted.invoice_no,
      posted.invoice_date, posted.commission_type, posted.delivery_date, posted.stage,
      posted.latest_update, posted.payment_checked, posted.approvals_in_writing,
      posted.artwork_signed_off, posted.dos_pre_approved)
    returning id into mid;
  else
    select * into saved from public.mofs m where m.id = mid;
    if not found then
      raise exception 'MOF not found.' using errcode = 'P0002';
    end if;
    if round(posted.vo_amount, 2) <> saved.vo_amount then
      raise exception 'Add or change variation orders on the MOF''s VO list.'
        using errcode = '22023';
    end if;
    if saved.site_stage = 'completed' and why is null
      and jsonb_array_length(coalesce(save_mof.changes, '[]'::jsonb)) > 0 then
      raise exception 'This job is already completed. Write the reason for the change.'
        using errcode = '22023';
    end if;

    update public.mofs m set
      mof_no = posted.mof_no,
      loa_date = posted.loa_date,
      salesperson_id = posted.salesperson_id,
      second_salesperson_id = posted.second_salesperson_id,
      project_id = posted.project_id,
      company_name = posted.company_name,
      project_name = posted.project_name,
      loa_no = posted.loa_no,
      quote_no = posted.quote_no,
      site_address = posted.site_address,
      site_contact_name = posted.site_contact_name,
      site_contact_mobile = posted.site_contact_mobile,
      office_pic_id = posted.office_pic_id,
      customer_contact = posted.customer_contact,
      accounts_contact = posted.accounts_contact,
      customer_name = posted.customer_name,
      customer_mobile = posted.customer_mobile,
      accounts_name = posted.accounts_name,
      accounts_mobile = posted.accounts_mobile,
      accounts_email = posted.accounts_email,
      scope = posted.scope,
      installer_name = posted.installer_name,
      retention_pct = posted.retention_pct,
      invoice_no = posted.invoice_no,
      invoice_date = posted.invoice_date,
      commission_type = posted.commission_type,
      delivery_date = posted.delivery_date,
      stage = posted.stage,
      latest_update = posted.latest_update,
      payment_checked = posted.payment_checked,
      approvals_in_writing = posted.approvals_in_writing,
      artwork_signed_off = posted.artwork_signed_off,
      dos_pre_approved = posted.dos_pre_approved
    where m.id = mid;
    if not found then
      raise exception 'Only the MD, Purchasing or HR & Accounts can register or change an MOF.'
        using errcode = '42501';
    end if;
  end if;

  delete from public.mof_lines l
  where l.mof_id = mid
    and l.id not in (
      select (line ->> 'id')::uuid
      from jsonb_array_elements(save_mof.lines) as line
      where line ->> 'id' is not null
    );

  update public.mof_lines l set
    product = posted_line.product,
    product_code = posted_line.product_code,
    stock_type = posted_line.stock_type,
    supplier = posted_line.supplier,
    qty = posted_line.qty,
    unit = posted_line.unit,
    area_m2 = posted_line.area_m2
  from jsonb_populate_recordset(null::public.mof_lines, save_mof.lines) as posted_line
  where posted_line.id is not null
    and l.id = posted_line.id
    and l.mof_id = mid;

  insert into public.mof_lines (mof_id, product, product_code, stock_type, supplier, qty, unit,
    area_m2)
  select mid, posted_line.product, posted_line.product_code, posted_line.stock_type,
    posted_line.supplier,
    posted_line.qty, posted_line.unit, posted_line.area_m2
  from jsonb_populate_recordset(null::public.mof_lines, save_mof.lines) as posted_line
  where posted_line.id is null;

  if saved.id is not null and round(posted.contract_sum, 2) <> saved.contract_sum then
    perform public.update_mof_total(mid, posted.contract_sum, saved.vo_amount,
      save_mof.reason);
  end if;

  if save_mof.cost is not null then
    update public.mof_costs c set cost = save_mof.cost where c.mof_id = mid;
    if not found then
      insert into public.mof_costs (mof_id, cost) values (mid, save_mof.cost);
    end if;
  end if;

  if saved.id is not null then
    insert into public.mof_changes (mof_id, field, old_value, new_value, reason)
    select mid, c.field, c.old_value, c.new_value, why
    from jsonb_to_recordset(coalesce(save_mof.changes, '[]'::jsonb))
      as c(field text, old_value text, new_value text);
  end if;

  return mid;
end;
$$;

create or replace function public.import_mofs(import_rows jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  r jsonb;
  mid uuid;
  cur public.mofs;
  new_sum numeric;
  vo_change numeric;
  vo_date date;
begin
  for r in select value from jsonb_array_elements(import_rows) loop
    if r ? 'id' then
      mid := (r ->> 'id')::uuid;
      select * into cur from public.mofs m where m.id = mid;
      if not found then
        raise exception 'MOF % could not be updated.', mid;
      end if;

      update public.mofs m set
        mof_no = case when r ? 'mof_no' then r ->> 'mof_no' else m.mof_no end,
        loa_date = case when r ? 'loa_date' then (r ->> 'loa_date')::date else m.loa_date end,
        salesperson_id = case when r ? 'salesperson_id' then (r ->> 'salesperson_id')::uuid else m.salesperson_id end,
        second_salesperson_id = case when r ? 'second_salesperson_id' then (r ->> 'second_salesperson_id')::uuid else m.second_salesperson_id end,
        company_name = case when r ? 'company_name' then r ->> 'company_name' else m.company_name end,
        project_name = case when r ? 'project_name' then r ->> 'project_name' else m.project_name end,
        loa_no = case when r ? 'loa_no' then r ->> 'loa_no' else m.loa_no end,
        quote_no = case when r ? 'quote_no' then r ->> 'quote_no' else m.quote_no end,
        site_address = case when r ? 'site_address' then r ->> 'site_address' else m.site_address end,
        customer_contact = case when r ? 'customer_contact' then r ->> 'customer_contact' else m.customer_contact end,
        accounts_contact = case when r ? 'accounts_contact' then r ->> 'accounts_contact' else m.accounts_contact end,
        scope = case when r ? 'scope' then r ->> 'scope' else m.scope end,
        installer_name = case when r ? 'installer_name' then r ->> 'installer_name' else m.installer_name end,
        retention_pct = case when r ? 'retention_pct' then (r ->> 'retention_pct')::numeric else m.retention_pct end,
        invoice_no = case when r ? 'invoice_no' then r ->> 'invoice_no' else m.invoice_no end,
        invoice_date = case when r ? 'invoice_date' then (r ->> 'invoice_date')::date else m.invoice_date end,
        commission_type = case when r ? 'commission_type' then r ->> 'commission_type' else m.commission_type end,
        delivery_date = case when r ? 'delivery_date' then (r ->> 'delivery_date')::date else m.delivery_date end,
        stage = case when r ? 'stage' then r ->> 'stage' else m.stage end,
        latest_update = case when r ? 'latest_update' then r ->> 'latest_update' else m.latest_update end
      where m.id = mid;
      if not found then
        raise exception 'Only the MD, Purchasing or HR & Accounts can change an MOF.'
          using errcode = '42501';
      end if;

      new_sum := coalesce((r ->> 'contract_sum')::numeric, cur.contract_sum);
      if round(new_sum, 2) <> cur.contract_sum then
        perform public.update_mof_total(mid, new_sum, cur.vo_amount, 'Imported');
      end if;
      vo_change := round(coalesce((r ->> 'vo_amount')::numeric, cur.vo_amount), 2)
        - cur.vo_amount;
      vo_date := current_date;
    else
      insert into public.mofs (mof_no, loa_date, salesperson_id, second_salesperson_id,
        company_name, project_name, loa_no, quote_no, site_address, customer_contact,
        accounts_contact, scope, installer_name, contract_sum, retention_pct,
        invoice_no, invoice_date, commission_type, delivery_date, stage, latest_update)
      values (
        r ->> 'mof_no',
        (r ->> 'loa_date')::date,
        (r ->> 'salesperson_id')::uuid,
        (r ->> 'second_salesperson_id')::uuid,
        r ->> 'company_name',
        r ->> 'project_name',
        r ->> 'loa_no',
        r ->> 'quote_no',
        r ->> 'site_address',
        r ->> 'customer_contact',
        r ->> 'accounts_contact',
        r ->> 'scope',
        r ->> 'installer_name',
        (r ->> 'contract_sum')::numeric,
        (r ->> 'retention_pct')::numeric,
        r ->> 'invoice_no',
        (r ->> 'invoice_date')::date,
        r ->> 'commission_type',
        (r ->> 'delivery_date')::date,
        r ->> 'stage',
        r ->> 'latest_update'
      )
      returning id into mid;
      vo_change := round(coalesce((r ->> 'vo_amount')::numeric, 0), 2);
      vo_date := (r ->> 'loa_date')::date;
    end if;

    if vo_change <> 0 then
      insert into public.mof_variation_orders (mof_id, vo_no, confirmed_on, amount, description)
      select mid, 'VO' || (count(*) + 1), vo_date, vo_change, 'Imported'
      from public.mof_variation_orders v
      where v.mof_id = mid;
    end if;

    if r ? 'lines' then
      delete from public.mof_lines l where l.mof_id = mid;
      insert into public.mof_lines (mof_id, product, product_code, stock_type, supplier, qty, unit,
    area_m2)
      select mid, line ->> 'product', line ->> 'product_code', line ->> 'stock_type', line ->> 'supplier',
        (line ->> 'qty')::numeric, line ->> 'unit', (line ->> 'area_m2')::numeric
      from jsonb_array_elements(r -> 'lines') as line;
    end if;

    if r ? 'cost' then
      update public.mof_costs c set cost = (r ->> 'cost')::numeric where c.mof_id = mid;
      if not found then
        insert into public.mof_costs (mof_id, cost) values (mid, (r ->> 'cost')::numeric);
      end if;
    end if;
  end loop;
end;
$$;
