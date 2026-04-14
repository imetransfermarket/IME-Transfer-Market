// ISR: Revalidate cache every 1 hour (3600 seconds)
export const revalidate = 3600;

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Trophy,
  Users,
  Heart,
  TrendingUp,
  ArrowUp,
  ArrowDown,
  Minus,
  ChevronRight,
  Clock,
} from "lucide-react";
import { supabase } from "@/lib/supabase-server";

interface Faction {
  id: string;
  name: string;
  logo: string;
  type: string;
  color: string;
  memberCount: number;
  likeCount: number;
  previous_rank?: number | null;
  trend?: "up" | "down" | "same";
}

const getRankStyle = (rank: number) => {
  switch (rank) {
    case 1:
      return "bg-yellow-500 text-white border-yellow-600 shadow-lg shadow-yellow-500/25";
    case 2:
      return "bg-gray-300 text-gray-900 border-gray-400 shadow-lg shadow-gray-300/25";
    case 3:
      return "bg-amber-600 text-white border-amber-700 shadow-lg shadow-amber-600/25";
    default:
      return "bg-slate-700 text-gray-300 border-slate-600";
  }
};

const getTrendIcon = (trend?: "up" | "down" | "same") => {
  if (trend === "up")
    return <ArrowUp className="w-4 h-4 md:w-5 md:h-5 text-green-500" />;
  if (trend === "down")
    return <ArrowDown className="w-4 h-4 md:w-5 md:h-5 text-red-500" />;
  return <Minus className="w-4 h-4 md:w-5 md:h-5 text-gray-400" />;
};

const getTrendText = (
  trend?: "up" | "down" | "same",
  previous_rank?: number | null,
) => {
  if (trend === "up" && previous_rank) return `↑ #${previous_rank}`;
  if (trend === "down" && previous_rank) return `↓ #${previous_rank}`;
  return "=";
};

export default async function LeaderboardPage() {
  // Fetch data di Server Component
  const { data: snapshotData } = await supabase
    .from("leaderboard_snapshots")
    .select(
      `
      id,
      snapshot_hour,
      rank,
      previous_rank,
      trend,
      like_count,
      member_count,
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
  let lastUpdated = "";

  if (snapshotData && snapshotData.length > 0) {
    lastUpdated = snapshotData[0].snapshot_hour;

    // Filter duplicate faction IDs
    const seenIds = new Set<string>();
    factions = snapshotData
      .filter((item: any) => {
        if (seenIds.has(item.factions.id)) return false;
        seenIds.add(item.factions.id);
        return true;
      })
      .map((item: any) => ({
        id: item.factions.id,
        name: item.factions.name,
        logo: item.factions.logo,
        type: item.factions.type,
        color: item.factions.color,
        memberCount: item.member_count,
        likeCount: item.like_count,
        previous_rank: item.previous_rank,
        trend: item.trend,
      }));
  } else {
    // Fallback: fetch real-time data
    const { data: factionsData } = await supabase
      .from("factions")
      .select("id, name, logo, type, color, like_count, member_count")
      .order("like_count", { ascending: false })
      .limit(50);

    if (factionsData) {
      factions = factionsData.map((f: any, index: number) => ({
        id: f.id,
        name: f.name,
        logo: f.logo,
        type: f.type,
        color: f.color,
        memberCount: f.member_count || 0,
        likeCount: f.like_count || 0,
        previous_rank: undefined,
        trend: "same",
      }));
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex flex-col items-center">
            <div className="inline-flex items-center gap-2 md:gap-3 bg-slate-900 border border-slate-700 rounded-full px-4 md:px-6 py-2 md:py-3 mb-4">
              <Trophy className="w-6 h-6 md:w-8 md:h-8 text-yellow-500" />
              <h1 className="text-xl md:text-3xl font-bold text-white">
                Leaderboard Fraksi
              </h1>
            </div>
            {lastUpdated && (
              <div className="flex items-center gap-1 text-xs text-gray-500 mb-2">
                <Clock className="w-3 h-3" />
                <span>
                  Diperbarui:{" "}
                  {new Date(lastUpdated).toLocaleString("id-ID", {
                    dateStyle: "short",
                    timeStyle: "short",
                  })}
                </span>
              </div>
            )}
            <p className="text-gray-400 max-w-lg text-sm md:text-base px-4">
              Leaderboard ini menampilkan peringkat fraksi GTA 5 terpopuler
              berdasarkan total likes dari pengguna. Ranking dihitung dari
              jumlah likes yang diterima setiap fraksi. Icon panah menunjukkan
              perubahan posisi:
              <span className="text-green-400 font-medium">🡅 Naik</span>{" "}
              (ranking meningkat),
              <span className="text-red-400 font-medium">🡇 Turun</span> (ranking
              menurun), atau
              <span className="text-gray-400 font-medium">− Sama</span> (posisi
              tidak berubah).
            </p>
          </div>
        </div>

        {/* Leaderboard */}
        <Card className="bg-slate-900 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              Top Fraksi
            </CardTitle>
          </CardHeader>
          <CardContent>
            {factions.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                Belum ada fraksi.
              </div>
            ) : (
              <div className="space-y-8">
                {factions.map((faction, index) => (
                  <Link key={faction.id} href={`/factions/${faction.id}`}>
                    <div className="flex items-center gap-3 md:gap-4 p-3 md:p-4 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors cursor-pointer group mb-4">
                      {/* Rank */}
                      <div
                        className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center font-bold text-base md:text-lg border-2 shrink-0 ${getRankStyle(index + 1)}`}
                      >
                        #{index + 1}
                      </div>

                      {/* Logo */}
                      <div className="w-12 h-12 md:w-14 md:h-14 rounded-full overflow-hidden border-2 border-slate-600 shrink-0">
                        <img
                          src={faction.logo || "/default-faction.png"}
                          alt={faction.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-white font-semibold text-sm md:text-lg truncate group-hover:text-green-400 transition-colors">
                          {faction.name}
                        </h3>
                        <div className="flex items-center gap-2 md:gap-4 text-xs md:text-sm text-gray-400">
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3 md:w-4 md:h-4" />
                            {faction.memberCount}
                          </span>
                          <span className="flex items-center gap-1">
                            <Heart className="w-3 h-3 md:w-4 md:h-4 text-red-400" />
                            {faction.likeCount}
                          </span>
                        </div>
                      </div>

                      {/* Trend */}
                      <div className="flex flex-col items-end gap-0.5 shrink-0">
                        {getTrendIcon(faction.trend)}
                        <span className="text-[10px] md:text-xs text-gray-500 whitespace-nowrap">
                          {getTrendText(faction.trend, faction.previous_rank)}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
