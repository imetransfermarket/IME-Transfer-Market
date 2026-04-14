import { FactionList } from "@/components/faction-list";
import { supabase } from "@/lib/supabase-server";

// ISR: Revalidate cache every 5 minutes (300 seconds)
export const revalidate = 300;

interface Faction {
  id: string;
  name: string;
  logo: string;
  type: string;
  color: string;
  memberCount: number;
}

export default async function FactionsPage() {
  // Fetch factions data on server
  const { data: factionsData } = await supabase
    .from("factions")
    .select("id, name, logo, type, color, created_at")
    .order("created_at", { ascending: false });

  // Fetch member counts
  const { data: membersData } = await supabase
    .from("members")
    .select("faction_id");

  // Calculate member count per faction
  const memberCounts: Record<string, number> = {};
  membersData?.forEach((member) => {
    memberCounts[member.faction_id] =
      (memberCounts[member.faction_id] || 0) + 1;
  });

  const factions: Faction[] =
    factionsData?.map((faction) => ({
      id: faction.id,
      name: faction.name,
      logo: faction.logo || "/default-faction.png",
      type: faction.type,
      color: faction.color,
      memberCount: memberCounts[faction.id] || 0,
    })) || [];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-4">
          Daftar <span className="text-red-600">Fraksi</span>
        </h1>
        <p className="text-gray-400">
          Jelajahi semua fraksi dan gang yang ada di IME Roleplay
        </p>
      </div>

      {/* Client Component for interactive tabs */}
      <FactionList factions={factions} />
    </div>
  );
}
