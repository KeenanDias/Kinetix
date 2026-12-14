-- =============================================================================
-- Kinetix 0007 — teams for each session
-- The host splits approved players into teams in the portal (drag and drop or
-- auto-balance). Saved as JSON on the session:
--   {"v":1,"teams":[{"id":"t1","name":"Team 1","players":["<registration id>:0", ...]}],"seen":[...]}
-- ":0" is the registrant, ":1".. their guests. Anyone not on a team is in the queue.
-- Admin-only: anonymous visitors have column-level grants on sessions (0001) and
-- this column isn't granted to them, so the public site can't read it.
-- Run after 0006 in the Supabase SQL editor. Safe to re-run.
-- =============================================================================

alter table public.sessions
  add column if not exists teams jsonb;
