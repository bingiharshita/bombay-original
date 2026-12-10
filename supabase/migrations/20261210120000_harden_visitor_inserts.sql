/*
# Harden visitor inserts (defence in depth)

Run AFTER 20261207124640_create_enquiries_and_contact_messages.sql.
Non-destructive and safe to re-run: no tables, columns or rows are dropped or changed.

1. Privileges
   - Supabase's default privileges give `anon`/`authenticated` ALL rights on new
     public tables (SELECT, UPDATE, DELETE, TRUNCATE, …). RLS already blocks
     SELECT/UPDATE/DELETE, but TRUNCATE is not covered by RLS. Revoke everything,
     then grant INSERT on only the columns the website sends.
   - Visitors can no longer set `status` or `created_at`; the defaults
     ('new', now()) always apply.

2. Data checks (match the limits the website already enforces)
   - Lengths, traveller range, allowed time_of_day values, basic email shape.
   - Added NOT VALID: enforced for every new row, without failing on any
     existing rows (relevant only if this is ever applied to a database that
     already has data).

3. RLS policies are unchanged (INSERT-only for anon/authenticated).
*/

-- ── 1. Privileges ───────────────────────────────────────────────────
REVOKE ALL ON experience_enquiries FROM anon, authenticated;
REVOKE ALL ON contact_messages     FROM anon, authenticated;

GRANT INSERT (id, occasion, interests, preferred_date, time_of_day, travellers,
              name, email, phone, notes, interested_experience)
  ON experience_enquiries TO anon, authenticated;

GRANT INSERT (id, name, email, subject, message)
  ON contact_messages TO anon, authenticated;

-- ── 2. Data checks ──────────────────────────────────────────────────
DO $$
BEGIN
  -- experience_enquiries
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'enq_occasion_len') THEN
    ALTER TABLE experience_enquiries ADD CONSTRAINT enq_occasion_len
      CHECK (char_length(occasion) BETWEEN 1 AND 60) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'enq_interests_count') THEN
    ALTER TABLE experience_enquiries ADD CONSTRAINT enq_interests_count
      CHECK (cardinality(interests) <= 20) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'enq_time_of_day') THEN
    ALTER TABLE experience_enquiries ADD CONSTRAINT enq_time_of_day
      CHECK (time_of_day IS NULL OR time_of_day IN ('morning', 'afternoon', 'evening', 'night')) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'enq_travellers_range') THEN
    ALTER TABLE experience_enquiries ADD CONSTRAINT enq_travellers_range
      CHECK (travellers BETWEEN 1 AND 40) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'enq_name_len') THEN
    ALTER TABLE experience_enquiries ADD CONSTRAINT enq_name_len
      CHECK (char_length(btrim(name)) BETWEEN 1 AND 120) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'enq_email_shape') THEN
    ALTER TABLE experience_enquiries ADD CONSTRAINT enq_email_shape
      CHECK (char_length(email) <= 200 AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$') NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'enq_phone_len') THEN
    ALTER TABLE experience_enquiries ADD CONSTRAINT enq_phone_len
      CHECK (phone IS NULL OR char_length(phone) <= 40) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'enq_notes_len') THEN
    ALTER TABLE experience_enquiries ADD CONSTRAINT enq_notes_len
      CHECK (notes IS NULL OR char_length(notes) <= 4000) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'enq_experience_len') THEN
    ALTER TABLE experience_enquiries ADD CONSTRAINT enq_experience_len
      CHECK (interested_experience IS NULL OR char_length(interested_experience) <= 200) NOT VALID;
  END IF;

  -- contact_messages
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'msg_name_len') THEN
    ALTER TABLE contact_messages ADD CONSTRAINT msg_name_len
      CHECK (char_length(btrim(name)) BETWEEN 1 AND 120) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'msg_email_shape') THEN
    ALTER TABLE contact_messages ADD CONSTRAINT msg_email_shape
      CHECK (char_length(email) <= 200 AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$') NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'msg_subject_allowed') THEN
    ALTER TABLE contact_messages ADD CONSTRAINT msg_subject_allowed
      CHECK (subject IN ('general', 'booking', 'private', 'press')) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'msg_message_len') THEN
    ALTER TABLE contact_messages ADD CONSTRAINT msg_message_len
      CHECK (char_length(btrim(message)) BETWEEN 1 AND 4000) NOT VALID;
  END IF;
END $$;
