-- =============================================================================
-- Kinetix 0008 — players added by the host
-- For people who paid outside the website (e-Transfer sent directly, cash) and
-- told the host. The host adds them in the portal with a name, position and
-- skill level. They're saved as approved registrations, so they take a spot and
-- appear in the team builder. They have no email, phone or screenshot, and
-- never get emails.
-- Run after 0007 in the Supabase SQL editor. Safe to re-run.
-- =============================================================================

alter table public.registrations
  add column if not exists added_by_host boolean not null default false;

-- Contact details and the screenshot are only required for sign-ups through the website.
alter table public.registrations
  alter column email drop not null,
  alter column phone drop not null,
  alter column sender_name drop not null,
  alter column receipt_path drop not null;

do $$ begin
  alter table public.registrations
    add constraint registrations_site_signup_details
    check (added_by_host or (email is not null and phone is not null and sender_name is not null and receipt_path is not null));
exception when duplicate_object then null; end $$;

-- The waiver box is ticked on the website; host-added players agree in person.
alter table public.registrations drop constraint if exists registrations_waiver_accepted_check;
do $$ begin
  alter table public.registrations
    add constraint registrations_waiver_or_host check (waiver_accepted or added_by_host);
exception when duplicate_object then null; end $$;

-- Admins can add players (website sign-ups still go through the server with the service role).
drop policy if exists "admins insert registrations" on public.registrations;
create policy "admins insert registrations" on public.registrations
  for insert to authenticated with check (public.is_admin());
