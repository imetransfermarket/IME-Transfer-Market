-- Update faction type constraint to allow custom categories
-- Run this in Supabase SQL Editor

-- ============================================
-- UPDATE FACTIONS TYPE CONSTRAINT
-- ============================================
ALTER TABLE factions DROP CONSTRAINT IF EXISTS factions_type_check;

-- Add new constraint with custom faction types
ALTER TABLE factions ADD CONSTRAINT factions_type_check 
  CHECK (type IN ('high_tables', 'mafia', 'cs', 'official', 'unofficial', 'family'));

-- Verify the change
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'factions' AND column_name = 'type';
