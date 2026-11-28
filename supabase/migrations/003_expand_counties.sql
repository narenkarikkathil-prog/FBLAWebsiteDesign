-- =============================================================================
-- Sunroom: Expand supported Tampa Bay & nearby counties
-- =============================================================================

alter table public.events
  drop constraint if exists events_county_check;

alter table public.events
  add constraint events_county_check
  check (county in ('Pasco', 'Hillsborough', 'Pinellas', 'Polk', 'Hernando', 'Manatee'));
