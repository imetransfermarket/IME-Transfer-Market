import { TransferList } from "@/components/transfer-list";
import { supabase } from "@/lib/supabase-server";

// ISR: Revalidate cache every 1 minute (60 seconds) - transfers are dynamic
export const revalidate = 60;

interface Transfer {
  id: string;
  player_name: string;
  player_avatar: string;
  description: string | null;
  from_faction_id: string | null;
  to_faction_id: string | null;
  type: string;
  timestamp: string;
}

interface Faction {
  id: string;
  name: string;
  logo: string;
  color: string;
}

export default async function TransfersPage() {
  const { data: transfersData } = await supabase
    .from("transfers")
    .select("*")
    .order("timestamp", { ascending: false });

  const { data: factionsData } = await supabase.from("factions").select("*");

  const transfers: Transfer[] = transfersData || [];

  const factions: Record<string, Faction> = {};
  if (factionsData) {
    factionsData.forEach((f: Faction) => {
      factions[f.id] = f;
    });
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-4">Transfer Pemain</h1>
        <p className="text-gray-300 text-lg">
          Pantau aktivitas transfer pemain di IME Roleplay Server
        </p>
      </div>
      <TransferList transfers={transfers} factions={factions} />
    </div>
  );
}
