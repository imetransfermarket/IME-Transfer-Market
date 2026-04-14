-- IME Roleplay Transfer Market Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PROFILES TABLE (for user roles)
-- ============================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE,
  username TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  PRIMARY KEY (id)
);

-- Enable RLS on profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own profile
CREATE POLICY "Users can view own profile" 
  ON profiles FOR SELECT 
  USING (auth.uid() = id);

-- Policy: Admins can view all profiles
CREATE POLICY "Admins can view all profiles" 
  ON profiles FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- Policy: Users can update their own profile
CREATE POLICY "Users can update own profile" 
  ON profiles FOR UPDATE 
  USING (auth.uid() = id);

-- ============================================
-- FACTIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS factions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  logo TEXT,
  type TEXT NOT NULL CHECK (type IN ('government', 'gang', 'company', 'other')),
  color TEXT DEFAULT '#000000',
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Enable RLS on factions
ALTER TABLE factions ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view factions
CREATE POLICY "Anyone can view factions" 
  ON factions FOR SELECT 
  TO PUBLIC 
  USING (true);

-- Policy: Only admins can insert/update/delete factions
CREATE POLICY "Only admins can modify factions" 
  ON factions FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- ============================================
-- MEMBERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS members (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  avatar TEXT,
  status TEXT NOT NULL CHECK (status IN ('Leader', 'Co-Leader', 'Member', 'Recruit', 'Veteran')),
  faction_id UUID REFERENCES factions(id) ON DELETE SET NULL,
  join_date TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  last_active TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Enable RLS on members
ALTER TABLE members ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view members
CREATE POLICY "Anyone can view members" 
  ON members FOR SELECT 
  TO PUBLIC 
  USING (true);

-- Policy: Only admins can modify members
CREATE POLICY "Only admins can modify members" 
  ON members FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- ============================================
-- TRANSFERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS transfers (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  player_name TEXT NOT NULL,
  player_avatar TEXT,
  from_faction_id UUID REFERENCES factions(id) ON DELETE SET NULL,
  to_faction_id UUID REFERENCES factions(id) ON DELETE SET NULL,
  type TEXT NOT NULL CHECK (type IN ('Done Deal', 'Farewell', 'Out', 'In', 'Loan')),
  description TEXT,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Enable RLS on transfers
ALTER TABLE transfers ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view transfers
CREATE POLICY "Anyone can view transfers" 
  ON transfers FOR SELECT 
  TO PUBLIC 
  USING (true);

-- Policy: Only admins can modify transfers
CREATE POLICY "Only admins can modify transfers" 
  ON transfers FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- ============================================
-- NEWS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS news (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  content TEXT NOT NULL,
  image TEXT,
  author TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('transfer', 'faction', 'general', 'event')),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Enable RLS on news
ALTER TABLE news ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view news
CREATE POLICY "Anyone can view news" 
  ON news FOR SELECT 
  TO PUBLIC 
  USING (true);

-- Policy: Only admins can modify news
CREATE POLICY "Only admins can modify news" 
  ON news FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- ============================================
-- FACTION LIKES TABLE (Anonymous likes)
-- ============================================
CREATE TABLE IF NOT EXISTS faction_likes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  faction_id UUID REFERENCES factions(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Enable RLS on faction_likes
ALTER TABLE faction_likes ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view likes
CREATE POLICY "Anyone can view faction likes" 
  ON faction_likes FOR SELECT 
  TO PUBLIC 
  USING (true);

-- Policy: Anyone can add likes (anonymous)
CREATE POLICY "Anyone can add faction likes" 
  ON faction_likes FOR INSERT 
  TO PUBLIC 
  WITH CHECK (true);

-- Policy: Anyone can delete their own likes (for unlike feature)
-- Note: This allows anyone to delete any like since we don't track user identity
CREATE POLICY "Anyone can delete faction likes" 
  ON faction_likes FOR DELETE 
  TO PUBLIC 
  USING (true);

-- ============================================
-- RUMORS TABLE (Transfer rumors with percentage)
-- ============================================
CREATE TABLE IF NOT EXISTS rumors (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  player_name TEXT NOT NULL,
  player_photo TEXT,
  target_faction_id UUID REFERENCES factions(id) ON DELETE SET NULL,
  percentage INTEGER NOT NULL CHECK (percentage >= 0 AND percentage <= 100),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'confirmed', 'cancelled')),
  related_news_id UUID REFERENCES news(id) ON DELETE SET NULL,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Enable RLS on rumors
ALTER TABLE rumors ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view rumors
CREATE POLICY "Anyone can view rumors" 
  ON rumors FOR SELECT 
  TO PUBLIC 
  USING (true);

-- Policy: Only admins can modify rumors
CREATE POLICY "Only admins can modify rumors" 
  ON rumors FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- ============================================
-- CREATE ADMIN USER (Run this after creating user in Auth UI)
-- ============================================
-- Uncomment and run after creating admin user:
-- INSERT INTO profiles (id, username, role) 
-- VALUES ('USER_ID_HERE', 'admin', 'admin');
