-- Create leaderboard_snapshots table
CREATE TABLE IF NOT EXISTS leaderboard_snapshots (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  snapshot_hour TIMESTAMP WITH TIME ZONE NOT NULL,
  faction_id UUID REFERENCES factions(id) ON DELETE CASCADE,
  rank INTEGER NOT NULL,
  previous_rank INTEGER,
  trend TEXT CHECK (trend IN ('up', 'down', 'same')),
  like_count INTEGER NOT NULL,
  member_count INTEGER NOT NULL
);

-- Create index for faster queries
CREATE INDEX idx_leaderboard_snapshots_hour ON leaderboard_snapshots(snapshot_hour);
CREATE INDEX idx_leaderboard_snapshots_faction ON leaderboard_snapshots(faction_id);
CREATE INDEX idx_leaderboard_snapshots_rank ON leaderboard_snapshots(rank);

-- Enable RLS (public read access)
ALTER TABLE leaderboard_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access" ON leaderboard_snapshots
  FOR SELECT USING (true);

-- Function to calculate leaderboard snapshot
CREATE OR REPLACE FUNCTION calculate_leaderboard_snapshot()
RETURNS VOID AS $$
DECLARE
  current_hour TIMESTAMP WITH TIME ZONE;
  last_snapshot_hour TIMESTAMP WITH TIME ZONE;
  faction_record RECORD;
BEGIN
  -- Get current hour (rounded down)
  current_hour := DATE_TRUNC('hour', NOW());
  
  -- Find the most recent snapshot hour (for comparison)
  SELECT MAX(snapshot_hour) INTO last_snapshot_hour
  FROM leaderboard_snapshots
  WHERE snapshot_hour < current_hour;

  -- Delete old snapshots (keep only last 24 hours)
  DELETE FROM leaderboard_snapshots 
  WHERE snapshot_hour < current_hour - INTERVAL '24 hours';
  
  -- Also delete current hour snapshot if exists (for manual refresh)
  DELETE FROM leaderboard_snapshots 
  WHERE snapshot_hour = current_hour;

  -- Calculate new snapshot with likes and members count
  FOR faction_record IN 
    WITH faction_likes_count AS (
      SELECT faction_id, COUNT(*) as like_count
      FROM faction_likes
      GROUP BY faction_id
    ),
    faction_members_count AS (
      SELECT faction_id, COUNT(*) as member_count
      FROM members
      GROUP BY faction_id
    ),
    faction_stats AS (
      SELECT 
        f.id,
        COALESCE(fl.like_count, 0) as like_count,
        COALESCE(fm.member_count, 0) as member_count
      FROM factions f
      LEFT JOIN faction_likes_count fl ON fl.faction_id = f.id
      LEFT JOIN faction_members_count fm ON fm.faction_id = f.id
      ORDER BY like_count DESC, f.created_at ASC
      LIMIT 50
    ),
    ranked_factions AS (
      SELECT 
        fs.*,
        ROW_NUMBER() OVER (ORDER BY fs.like_count DESC) as current_rank,
        ls.rank as previous_rank
      FROM faction_stats fs
      LEFT JOIN leaderboard_snapshots ls ON 
        ls.faction_id = fs.id AND 
        ls.snapshot_hour = last_snapshot_hour
    )
    SELECT 
      id,
      like_count,
      member_count,
      current_rank,
      previous_rank,
      CASE 
        WHEN previous_rank IS NULL THEN 'same'
        WHEN current_rank < previous_rank THEN 'up'
        WHEN current_rank > previous_rank THEN 'down'
        ELSE 'same'
      END as trend
    FROM ranked_factions
    ORDER BY current_rank
  LOOP
    -- Insert snapshot
    INSERT INTO leaderboard_snapshots (
      snapshot_hour,
      faction_id,
      rank,
      previous_rank,
      trend,
      like_count,
      member_count
    ) VALUES (
      current_hour,
      faction_record.id,
      faction_record.current_rank,
      faction_record.previous_rank,
      faction_record.trend,
      faction_record.like_count,
      faction_record.member_count
    );
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Enable pg_cron extension (run this first in Supabase SQL Editor if not enabled)
-- CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Schedule cron job to run every hour
-- Note: Run this manually in Supabase SQL Editor after enabling pg_cron
-- SELECT cron.schedule('leaderboard-snapshot', '0 * * * *', 'SELECT calculate_leaderboard_snapshot()');

-- Create initial snapshot
SELECT calculate_leaderboard_snapshot();
