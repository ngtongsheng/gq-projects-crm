-- More units on MOF product lines: ls (lump sum), ft_run (running feet) and m (running metres),
-- beside sqft, m2, roll and pcs. Only widens the allowed list: saved lines keep their unit.
alter table public.mof_lines drop constraint mof_lines_unit_check;

alter table public.mof_lines
  add constraint mof_lines_unit_check
  check (unit in ('sqft', 'm2', 'roll', 'pcs', 'ls', 'ft_run', 'm'));
