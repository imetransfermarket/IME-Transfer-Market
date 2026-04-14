import { HeroSection } from "@/components/landing";
import { TransfersSection } from "@/components/landing";
import { NewsSection } from "@/components/landing";
import { FactionsSection } from "@/components/landing";
import { supabase } from "@/lib/supabase-server";

// ISR: Revalidate cache every 1 minute (60 seconds) to match transfers page
export const revalidate = 60;

interface Transfer {
  id: string;
  player_name: string;
  player_avatar?: string;
  from_faction_id: string | null;
  to_faction_id: string | null;
  type: string;
  timestamp: string;
}

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  category: string;
  timestamp: string;
}

interface Faction {
  id: string;
  name: string;
  logo: string;
  type: string;
  color: string;
  memberCount: number;
  likeCount: number;
  trend?: "up" | "down" | "same";
}

interface FactionData {
  id: string;
  name: string;
  logo: string;
}

export default async function HomePage() {
  // Fetch transfers
  const { data: transfersData } = await supabase
    .from("transfers")
    .select(
      "id, player_name, player_avatar, from_faction_id, to_faction_id, type, timestamp",
    )
    .order("timestamp", { ascending: false })
    .limit(5);

  // Get all faction IDs referenced by transfers
  const transferFactionIds = new Set<string>();
  transfersData?.forEach((t) => {
    if (t.from_faction_id) transferFactionIds.add(t.from_faction_id);
    if (t.to_faction_id) transferFactionIds.add(t.to_faction_id);
  });

  // Fetch news
  const { data: newsData } = await supabase
    .from("news")
    .select("id, title, summary, category, timestamp")
    .order("timestamp", { ascending: false })
    .limit(5);

  // Try to fetch from leaderboard_snapshots first (same as leaderboard page)
  const { data: snapshotData } = await supabase
    .from("leaderboard_snapshots")
    .select(
      `
      faction_id,
      member_count,
      like_count,
      rank,
      previous_rank,
      trend,
      snapshot_hour,
      factions:faction_id (
        id,
        name,
        logo,
        type,
        color
      )
    `,
    )
    .order("snapshot_hour", { ascending: false })
    .order("rank", { ascending: true })
    .limit(50);

  let factions: Faction[] = [];

  if (snapshotData && snapshotData.length > 0) {
    // Use snapshot data (same as leaderboard)
    const seenIds = new Set<string>();
    factions = snapshotData
      .filter((item: any) => {
        if (seenIds.has(item.factions.id)) return false;
        seenIds.add(item.factions.id);
        return true;
      })
      .slice(0, 5)
      .map((item: any) => ({
        id: item.factions.id,
        name: item.factions.name,
        logo: item.factions.logo,
        type: item.factions.type,
        color: item.factions.color,
        memberCount: item.member_count || 0,
        likeCount: item.like_count || 0,
        trend: item.trend || "same",
      }));
  } else {
    // Fallback: fetch real-time data
    const { data: factionsData, error: factionsError } = await supabase
      .from("factions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5);

    if (factionsError) {
      console.error("Error fetching factions:", factionsError);
    }

    // Calculate member counts
    const { data: membersData } = await supabase
      .from("members")
      .select("faction_id");

    // Fetch faction likes
    const { data: likesData } = await supabase
      .from("faction_likes")
      .select("faction_id");

    // Calculate member count per faction
    const memberCounts: Record<string, number> = {};
    membersData?.forEach((member) => {
      memberCounts[member.faction_id] =
        (memberCounts[member.faction_id] || 0) + 1;
    });

    // Calculate like count per faction
    const likeCounts: Record<string, number> = {};
    likesData?.forEach((like) => {
      likeCounts[like.faction_id] = (likeCounts[like.faction_id] || 0) + 1;
    });

    // Map fallback data
    factions = (factionsData || []).map((f) => ({
      id: f.id,
      name: f.name,
      logo: f.logo || "/default-faction.png",
      type: f.type,
      color: f.color,
      memberCount: memberCounts[f.id] || 0,
      likeCount: likeCounts[f.id] || 0,
      trend: "same" as const,
    }));

    // Sort by like count (same as leaderboard)
    factions.sort((a, b) => b.likeCount - a.likeCount);
  }

  // Process data
  const transfers: Transfer[] = transfersData || [];

  const news: NewsItem[] = newsData || [];

  // Fetch all factions referenced by transfers
  let transferFactions: FactionData[] = [];
  if (transferFactionIds.size > 0) {
    const { data: tfData } = await supabase
      .from("factions")
      .select("id, name, logo")
      .in("id", Array.from(transferFactionIds));
    transferFactions = tfData || [];
  }

  // Build factions map for transfers (include all referenced factions)
  const factionsMap: Record<string, FactionData> = {};
  transferFactions.forEach((f) => {
    factionsMap[f.id] = { id: f.id, name: f.name, logo: f.logo };
  });

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <HeroSection />

      {/* Main Content */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Transfers Section */}
          <div className="lg:col-span-2">
            <TransfersSection transfers={transfers} factions={factionsMap} />
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <NewsSection news={news} />
            <FactionsSection factions={factions} />
          </div>
        </div>
      </div>
    </div>
  );
}
