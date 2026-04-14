import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Users,
  Heart,
  TrendingUp,
  ArrowUp,
  ArrowDown,
  Minus,
} from "lucide-react";
import { supabase } from "@/lib/supabase-server";
import { FactionTabs } from "@/components/faction-tabs";
import { FactionLikeButton } from "@/components/faction-like-button";

// ISR: Revalidate cache every 5 minutes (300 seconds)
export const revalidate = 300;

interface Faction {
  id: string;
  name: string;
  logo: string;
  description: string;
  type: string;
  color: string;
  created_at: string;
}

interface Member {
  id: string;
  name: string;
  role: string;
  avatar?: string;
}

interface Transfer {
  id: string;
  player_name: string;
  from_faction_name?: string;
  to_faction_name?: string;
  transfer_date: string;
  status: string;
}

const getTypeColor = (type: string) => {
  switch (type) {
    case "gang":
      return "bg-red-600 text-white";
    case "mafia":
      return "bg-purple-600 text-white";
    case "corporation":
      return "bg-blue-600 text-white";
    case "government":
      return "bg-green-600 text-white";
    default:
      return "bg-gray-600 text-white";
  }
};

const getTypeLabel = (type: string) => {
  switch (type) {
    case "gang":
      return "Gang";
    case "mafia":
      return "Mafia";
    case "corporation":
      return "Korporasi";
    case "government":
      return "Pemerintah";
    default:
      return type;
  }
};

export default async function FactionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Fetch faction data
  const { data: faction } = await supabase
    .from("factions")
    .select("*")
    .eq("id", id)
    .single();

  if (!faction) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white">
            Fraksi tidak ditemukan
          </h1>
          <Link href="/factions">
            <Button className="mt-4 bg-red-600 hover:bg-red-700">
              Kembali ke Daftar Fraksi
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // Fetch members
  const { data: members = [] } = await supabase
    .from("members")
    .select("*")
    .eq("faction_id", id)
    .order("created_at", { ascending: true });

  // Fetch transfers
  const { data: transfers = [] } = await supabase
    .from("transfers")
    .select("*")
    .or(`from_faction_id.eq.${id},to_faction_id.eq.${id}`)
    .order("transfer_date", { ascending: false });

  // Fetch like count
  const { count: likeCount = 0 } = await supabase
    .from("faction_likes")
    .select("*", { count: "exact", head: true })
    .eq("faction_id", id);

  // Fetch leaderboard rank
  const { data: snapshotData } = await supabase
    .from("leaderboard_snapshots")
    .select("rank, trend")
    .eq("faction_id", id)
    .order("snapshot_hour", { ascending: false })
    .limit(1)
    .single();

  const leaderboardRank = snapshotData?.rank || null;
  const trend = snapshotData?.trend || "same";

  const memberCount = members?.length ?? 0;
  const transferCount = transfers?.length ?? 0;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <Link href="/factions">
        <Button variant="ghost" className="mb-6 text-gray-300 hover:text-white">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Kembali ke Daftar Fraksi
        </Button>
      </Link>

      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
          {/* Logo */}
          <div className="w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden border-4 border-slate-600 shrink-0">
            <img
              src={faction.logo || "/default-faction.png"}
              alt={faction.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Info */}
          <div className="text-center md:text-left flex-1">
            <div className="flex items-center justify-center md:justify-start gap-3 mb-3">
              <h1 className="text-4xl font-bold text-white">{faction.name}</h1>
              {leaderboardRank && (
                <div className="flex items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-bold ${
                      leaderboardRank === 1
                        ? "bg-yellow-500/20 text-yellow-400"
                        : leaderboardRank === 2
                          ? "bg-gray-400/20 text-gray-300"
                          : leaderboardRank === 3
                            ? "bg-amber-600/20 text-amber-400"
                            : "bg-slate-700 text-gray-400"
                    }`}
                  >
                    #{leaderboardRank}
                  </span>
                  {trend === "up" && (
                    <ArrowUp className="w-5 h-5 text-green-500" />
                  )}
                  {trend === "down" && (
                    <ArrowDown className="w-5 h-5 text-red-500" />
                  )}
                  {trend === "same" && (
                    <Minus className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              )}
            </div>

            <Badge className={`${getTypeColor(faction.type)} mb-4`}>
              {getTypeLabel(faction.type)}
            </Badge>

            <p className="text-gray-300 mb-4 max-w-2xl">
              {faction.description}
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
              <div className="flex items-center gap-2 text-gray-400">
                <Users className="w-5 h-5" />
                <span>{memberCount} Anggota</span>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <TrendingUp className="w-5 h-5" />
                <span>{transferCount} Transfer</span>
              </div>

              {/* Client Component for Like Button */}
              <FactionLikeButton
                factionId={id}
                initialLikeCount={likeCount ?? 0}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs - Client Component */}
      <Card className="bg-slate-800 border-slate-700">
        <CardContent className="p-6">
          <FactionTabs
            members={members ?? []}
            transfers={transfers ?? []}
            factionId={id}
            factionName={faction.name}
            memberCount={memberCount}
            transferCount={transferCount}
          />
        </CardContent>
      </Card>
    </div>
  );
}
