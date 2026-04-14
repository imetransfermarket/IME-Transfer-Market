import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types for database tables
export interface Profile {
  id: string;
  username: string;
  role: "admin" | "user";
  created_at: string;
}

export interface Faction {
  id: string;
  name: string;
  logo: string;
  type: "government" | "gang" | "company" | "other";
  color: string;
  created_at: string;
}

export interface Member {
  id: string;
  name: string;
  avatar: string;
  status: "Leader" | "Co-Leader" | "Member" | "Recruit" | "Veteran";
  faction_id: string;
  join_date: string;
  last_active: string;
}

export interface Transfer {
  id: string;
  player_name: string;
  player_avatar: string;
  from_faction_id: string;
  to_faction_id: string;
  type: "Done Deal" | "Farewell" | "Out" | "In" | "Loan";
  description?: string;
  timestamp: string;
}

export interface News {
  id: string;
  title: string;
  summary: string;
  content: string;
  image: string;
  author: string;
  category: "transfer" | "faction" | "general" | "event";
  timestamp: string;
}
