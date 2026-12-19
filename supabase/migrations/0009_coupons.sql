-- =============================================================================
-- Kinetix 0009 — coupon codes
-- The host creates codes in the portal (e.g. KX11 = $11.00 per player). A player
-- enters one on the sign-up form and the e-Transfer amount drops to that price
-- (only if it's lower than the run's price). Codes work on every run until the
-- host switches them off. The code used is saved on the registration.
-- Only admins can see or change coupons; the sign-up form checks codes on the
-- server with the service role, so the list of codes is never public.
-- Run after 0008 in the Supabase SQL editor. Safe to re-run.
-- =============================================================================

create table if not exists public.coupons (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique check (code ~ '^[A-Z0-9-]{3,20}$'),  -- stored in capitals
  price_cents integer not null check (price_cents >= 0),               -- price per player with the code
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

alter table public.coupons enable row level security;

drop policy if exists "admins manage coupons" on public.coupons;
create policy "admins manage coupons" on public.coupons
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant select, insert, update, delete on public.coupons to authenticated;
grant all on public.coupons to service_role;
revoke all on public.coupons from anon;

alter table public.registrations
  add column if not exists coupon_code text;
