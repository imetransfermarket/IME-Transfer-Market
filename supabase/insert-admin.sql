-- Insert admin user to profiles table
-- User ID: cab44fcc-3bcc-4544-aad8-6b14414b0ebc

INSERT INTO profiles (id, username, role) 
VALUES ('cab44fcc-3bcc-4544-aad8-6b14414b0ebc', 'admin', 'admin')
ON CONFLICT (id) DO UPDATE SET role = 'admin';

-- Verify
SELECT * FROM profiles WHERE id = 'cab44fcc-3bcc-4544-aad8-6b14414b0ebc';
