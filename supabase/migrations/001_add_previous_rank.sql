-- Add previous_rank column to factions table for leaderboard trend tracking
ALTER TABLE factions ADD COLUMN IF NOT EXISTS previous_rank INTEGER;

-- Add comment for documentation
COMMENT ON COLUMN factions.previous_rank IS 'Stores the previous leaderboard rank for trend comparison (up/down/same)';
