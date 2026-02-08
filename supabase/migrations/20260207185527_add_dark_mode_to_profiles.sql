/*
  # Add dark mode preference to profiles

  1. Changes
    - Add `dark_mode` boolean column to `profiles` table
    - Default to false (light mode)
    - Allow users to toggle their preferred theme

  2. Security
    - No RLS changes needed as users can already update their own profile
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'dark_mode'
  ) THEN
    ALTER TABLE profiles ADD COLUMN dark_mode boolean DEFAULT false NOT NULL;
  END IF;
END $$;
