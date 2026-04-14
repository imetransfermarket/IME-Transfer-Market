-- Fix RLS infinite recursion error + Update faction type constraint
-- Run this in Supabase SQL Editor

-- ============================================
-- UPDATE FACTIONS TYPE CONSTRAINT
-- ============================================
ALTER TABLE factions DROP CONSTRAINT IF EXISTS factions_type_check;
ALTER TABLE factions ADD CONSTRAINT factions_type_check 
  CHECK (type IN ('mafia', 'cs', 'official', 'unofficial', 'family', 'government', 'gang', 'company', 'other'));

-- ============================================
-- DROP EXISTING POLICIES
-- ============================================
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Only admins can modify profiles" ON profiles;

-- ============================================
-- CREATE FIXED POLICIES (No recursion)
-- ============================================

-- Policy 1: Users can view their own profile
CREATE POLICY "Users can view own profile" 
  ON profiles FOR SELECT 
  USING (auth.uid() = id);

-- Policy 2: Anyone can view admin profiles (to check role)
CREATE POLICY "Anyone can view profiles" 
  ON profiles FOR SELECT 
  TO PUBLIC 
  USING (true);

-- Policy 3: Users can update their own profile
CREATE POLICY "Users can update own profile" 
  ON profiles FOR UPDATE 
  USING (auth.uid() = id);

-- Policy 4: Allow insert for authenticated users (for signup)
CREATE POLICY "Allow insert for auth users"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- ============================================
-- UPDATE OTHER TABLES POLICIES (Remove recursion)
-- ============================================

-- Fix Factions policies
DROP POLICY IF EXISTS "Only admins can modify factions" ON factions;
CREATE POLICY "Only admins can modify factions" 
  ON factions FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() 
      AND p.role = 'admin'
    )
  );

-- Fix Members policies  
DROP POLICY IF EXISTS "Only admins can modify members" ON members;
CREATE POLICY "Only admins can modify members" 
  ON members FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() 
      AND p.role = 'admin'
    )
  );

-- Fix Transfers policies
DROP POLICY IF EXISTS "Only admins can modify transfers" ON transfers;
CREATE POLICY "Only admins can modify transfers" 
  ON transfers FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() 
      AND p.role = 'admin'
    )
  );

-- Fix News policies
DROP POLICY IF EXISTS "Only admins can modify news" ON news;
CREATE POLICY "Only admins can modify news" 
  ON news FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() 
      AND p.role = 'admin'
    )
  );

-- ============================================
-- INSERT NEW ADMIN (if not exists)
-- ============================================
INSERT INTO profiles (id, username, role) 
VALUES ('b87731f1-ef27-4f50-8578-00a67a89eb56', 'imetransfermarket', 'admin')
ON CONFLICT (id) DO UPDATE SET role = 'admin';
