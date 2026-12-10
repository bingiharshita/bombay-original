/*
# Create experience enquiries and contact messages tables

1. Purpose
   The Bombay Original website collects two kinds of visitor submissions:
   - Custom experience enquiries (from the 5-step experience builder at /plan)
   - Contact form messages (from /contact)
   There is no sign-in on this site, so all writes happen as the `anon` role.

2. New Tables
   - `experience_enquiries`
     - `id` (uuid, primary key, auto-generated)
     - `occasion` (text, not null) - selected occasion key, e.g. 'first-visit'
     - `interests` (text array, not null) - selected interest keys, e.g. {food, history}
     - `preferred_date` (date, nullable) - approximate date the traveller has in mind
     - `time_of_day` (text, nullable) - 'morning' | 'afternoon' | 'evening' | 'night'
     - `travellers` (integer, not null, default 2) - number of travellers
     - `name` (text, not null) - traveller's name
     - `email` (text, not null) - reply-to address
     - `phone` (text, nullable) - optional phone/WhatsApp
     - `notes` (text, nullable) - dietary needs, occasions, extra context
     - `interested_experience` (text, nullable) - title of a catalogue experience, if enquiring from its page
     - `status` (text, not null, default 'new') - operator-side workflow status
     - `created_at` (timestamptz, default now())
   - `contact_messages`
     - `id` (uuid, primary key, auto-generated)
     - `name` (text, not null)
     - `email` (text, not null)
     - `subject` (text, not null, default 'general') - form dropdown choice
     - `message` (text, not null)
     - `status` (text, not null, default 'new') - operator-side workflow status
     - `created_at` (timestamptz, default now())

3. Security
   - RLS enabled on both tables.
   - No sign-in exists, so policies target `anon, authenticated`.
   - Visitors may INSERT their own enquiry/message; SELECT/UPDATE/DELETE are not
     granted, so submitted rows can never be read back or tampered with through
     the public site.
   - Grants limited accordingly (INSERT only to anon/authenticated; SELECT,
     UPDATE and full control reserved for the internal service_role).
*/

CREATE TABLE IF NOT EXISTS experience_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  occasion text NOT NULL,
  interests text[] NOT NULL DEFAULT '{}',
  preferred_date date,
  time_of_day text,
  travellers integer NOT NULL DEFAULT 2,
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  notes text,
  interested_experience text,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL DEFAULT 'general',
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE experience_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON experience_enquiries TO anon, authenticated;
GRANT INSERT ON contact_messages TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON experience_enquiries TO service_role;
GRANT SELECT, UPDATE, DELETE ON contact_messages TO service_role;

DROP POLICY IF EXISTS "anon_insert_experience_enquiries" ON experience_enquiries;
CREATE POLICY "anon_insert_experience_enquiries"
ON experience_enquiries FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "anon_insert_contact_messages" ON contact_messages;
CREATE POLICY "anon_insert_contact_messages"
ON contact_messages FOR INSERT
TO anon, authenticated
WITH CHECK (true);
