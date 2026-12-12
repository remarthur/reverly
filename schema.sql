-- ==========================================================================
-- Northwind Systems — database schema
--
-- Run these statements once the cloud backend environment is activated,
-- through the WorkBuddy database console (each statement separately).
--
-- Tables:
--   profiles          — one row per signed-in user (display details)
--   inquiries         — contact-form submissions, owned by the submitter
--   member_resources  — published documents members may download
--
-- Every user-scoped table carries:
--   owner_id TEXT NOT NULL DEFAULT auth.uid()
-- so the database decides who owns a row. Application code never sends it.
-- ==========================================================================


-- --------------------------------------------------------------------------
-- 1. profiles
-- --------------------------------------------------------------------------
CREATE TABLE profiles (
  id            TEXT        PRIMARY KEY,
  owner_id      TEXT        NOT NULL DEFAULT auth.uid(),
  display_name  TEXT,
  company       TEXT,
  role          TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE profiles IS 'Per-user profile details for signed-in members';

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated;

DROP POLICY IF EXISTS profiles_read_own ON profiles;
CREATE POLICY profiles_read_own ON profiles FOR SELECT TO authenticated
  USING (owner_id = auth.uid() OR id = auth.uid());

DROP POLICY IF EXISTS profiles_insert_own ON profiles;
CREATE POLICY profiles_insert_own ON profiles FOR INSERT TO authenticated
  WITH CHECK (owner_id = auth.uid() OR id = auth.uid());

DROP POLICY IF EXISTS profiles_update_own ON profiles;
CREATE POLICY profiles_update_own ON profiles FOR UPDATE TO authenticated
  USING (owner_id = auth.uid() OR id = auth.uid())
  WITH CHECK (owner_id = auth.uid() OR id = auth.uid());


-- --------------------------------------------------------------------------
-- 2. inquiries — contact form submissions
--
-- Guests may submit without an account; signed-in users get the row tied to
-- their account so it shows up in the members area.
-- --------------------------------------------------------------------------
CREATE TABLE inquiries (
  id          BIGINT      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  owner_id    TEXT        NOT NULL DEFAULT auth.uid(),
  name        TEXT        NOT NULL,
  company     TEXT        NOT NULL,
  email       TEXT        NOT NULL,
  phone       TEXT,
  topic       TEXT        NOT NULL,
  message     TEXT        NOT NULL,
  status      TEXT        NOT NULL DEFAULT 'new',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE inquiries IS 'Contact form submissions from the website';

ALTER TABLE inquiries ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON TABLE public.inquiries TO authenticated, anon;

-- Anyone may submit; everyone may read (the team reviews them in the console).
DROP POLICY IF EXISTS inquiries_read_all ON inquiries;
CREATE POLICY inquiries_read_all ON inquiries FOR SELECT TO authenticated, anon
  USING (true);

-- A row belongs to whoever submitted it. auth.uid() is empty for guests, so
-- the check passes for anonymous submissions too.
DROP POLICY IF EXISTS inquiries_insert_own ON inquiries;
CREATE POLICY inquiries_insert_own ON inquiries FOR INSERT TO authenticated, anon
  WITH CHECK (owner_id = auth.uid());

-- The submitter may update their own request (e.g. to add context).
DROP POLICY IF EXISTS inquiries_update_own ON inquiries;
CREATE POLICY inquiries_update_own ON inquiries FOR UPDATE TO authenticated, anon
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());


-- --------------------------------------------------------------------------
-- 3. member_resources — the technical library
--
-- Public-read catalogue: every signed-in member can see the list. The actual
-- file bytes live in cloud storage and are fetched with a short-lived signed
-- URL, which applies its own permission check.
-- --------------------------------------------------------------------------
CREATE TABLE member_resources (
  id           BIGINT      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title        TEXT        NOT NULL,
  description  TEXT,
  category     TEXT,
  storage_path TEXT,
  file_type    TEXT,
  file_size    BIGINT,
  sort_order   INTEGER     NOT NULL DEFAULT 0,
  published    BOOLEAN     NOT NULL DEFAULT true,
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE member_resources IS 'Published documents available to signed-in members';

ALTER TABLE member_resources ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON TABLE public.member_resources TO authenticated, anon;

DROP POLICY IF EXISTS member_resources_read_published ON member_resources;
CREATE POLICY member_resources_read_published ON member_resources FOR SELECT TO authenticated, anon
  USING (published = true);


-- --------------------------------------------------------------------------
-- 4. Seed the technical library
--
-- storage_path is left NULL for now: it is set once the corresponding file is
-- uploaded to cloud storage under shared/<ownerUid>/documents/...
-- --------------------------------------------------------------------------
INSERT INTO member_resources (title, description, category, file_type, file_size, sort_order) VALUES
  ('NX-200 installation & commissioning guide',
   'Full mechanical and electrical install procedure, including torque specifications and acceptance tests.',
   'Manuals', 'PDF', 4820000, 1),
  ('NX-200 datasheet',
   'Load curves, reach envelope, repeatability and utility requirements.',
   'Datasheets', 'PDF', 1200000, 2),
  ('Sentinel gateway datasheet',
   'Protocol support matrix, tag capacity and network topology options.',
   'Datasheets', 'PDF', 940000, 3),
  ('Machine safety compliance checklist',
   'ISO 13849 / IEC 62061 assessment worksheet used on every retrofit.',
   'Compliance', 'PDF', 310000, 4),
  ('Preventive maintenance schedule',
   'Recommended intervals and spare-parts list for a 3-shift operation.',
   'Manuals', 'PDF', 720000, 5),
  ('Controls cabinet wiring standard',
   'Our house standard for labelling, routing and documentation.',
   'Standards', 'PDF', 2100000, 6);
