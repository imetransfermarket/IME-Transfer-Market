"use client";

import { useState, useEffect, use } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeft,
  Users,
  Heart,
  ArrowRightLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Minus,
} from "lucide-react";

interface FactionDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

interface Member {
  id: string;
  name: string;
  avatar: string | null;
  role: string;
  faction_id: string;
}

interface Faction {
  id: string;
  name: string;
  logo: string;
  type: string;
  color: string;
  description?: string;
}

const getRoleColor = (role: string) => {
  switch (role) {
    case "leader":
      return "bg-red-600 text-white";
    case "co-leader":
      return "bg-orange-600 text-white";
    case "veteran":
      return "bg-purple-600 text-white";
    case "member":
      return "bg-blue-600 text-white";
    case "recruit":
      return "bg-green-600 text-white";
    default:
      return "bg-gray-600 text-white";
  }
};

const getRoleLabel = (role: string) => {
  switch (role) {
    case "leader":
      return "Pemimpin";
    case "co-leader":
      return "Wakil Pemimpin";
    case "veteran":
      return "Veteran";
    case "member":
      return "Anggota";
    case "recruit":
      return "Rekrutan";
    default:
      return role;
  }
};

const getTypeLabel = (type: string) => {
  const types: Record<string, string> = {
    high_tables: "High Tables",
    mafia: "Mafia",
    cs: "CS",
    official: "Official",
    unofficial: "Unofficial",
    family: "Family",
  };
  return types[type] || type;
};

export default function FactionDetailPage({ params }: FactionDetailPageProps) {
  const { id } = use(params);
  const [faction, setFaction] = useState<Faction | null>(null);
  const [factionMembers, setFactionMembers] = useState<Member[]>([]);
  const [transferCount, setTransferCount] = useState(0);
  const [likeCount, setLikeCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [leaderboardRank, setLeaderboardRank] = useState<number | null>(null);
  const [trend, setTrend] = useState<"up" | "down" | "same">("same");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      try {
        // Fetch faction
        const { data: factionData, error: factionError } = await supabase
          .from("factions")
          .select("*")
          .eq("id", id)
          .single();

        if (factionError || !factionData) {
          notFound();
          return;
        }

        setFaction(factionData);

        // Fetch members
        const { data: membersData } = await supabase
          .from("members")
          .select("*")
          .eq("faction_id", id);

        setFactionMembers(membersData || []);

        // Fetch transfer count for this faction
        const { count: transfersCount } = await supabase
          .from("transfers")
          .select("*", { count: "exact", head: true })
          .or(`from_faction_id.eq.${id},to_faction_id.eq.${id}`);

        setTransferCount(transfersCount || 0);

        // Fetch like count
        const { count } = await supabase
          .from("faction_likes")
          .select("*", { count: "exact", head: true })
          .eq("faction_id", id);

        setLikeCount(count || 0);

        // Fetch leaderboard rank and trend from snapshot
        const { data: snapshotData } = await supabase
          .from("leaderboard_snapshots")
          .select("rank, trend")
          .eq("faction_id", id)
          .order("snapshot_hour", { ascending: false })
          .limit(1)
          .single();

        if (snapshotData) {
          setLeaderboardRank(snapshotData.rank);
          setTrend(snapshotData.trend);
        }

        // Check if liked from localStorage
        const likedFactions = JSON.parse(
          localStorage.getItem("likedFactions") || "[]",
        );
        setIsLiked(likedFactions.includes(id));
      } catch (error) {
        console.error("Error fetching faction data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleLike = async () => {
    if (!id || !faction) return;

    const likedFactions = JSON.parse(
      localStorage.getItem("likedFactions") || "[]",
    );

    if (isLiked) {
      // Unlike - remove one like from database
      // Since we don't track individual users, we delete the most recent like
      const { error } = await supabase
        .from("faction_likes")
        .delete()
        .eq("faction_id", id)
        .order("created_at", { ascending: false })
        .limit(1);

      if (!error) {
        const newLiked = likedFactions.filter((fid: string) => fid !== id);
        localStorage.setItem("likedFactions", JSON.stringify(newLiked));
        setIsLiked(false);
        setLikeCount((prev) => Math.max(0, prev - 1));
      }
    } else {
      // Like - add to database
      const { error } = await supabase
        .from("faction_likes")
        .insert({ faction_id: id });

      if (!error) {
        likedFactions.push(id);
        localStorage.setItem("likedFactions", JSON.stringify(likedFactions));
        setIsLiked(true);
        setLikeCount((prev) => prev + 1);
      }
    }
  };

  const sortedMembers = factionMembers.sort((a: Member, b: Member) => {
    const roleOrder: Record<string, number> = {
      leader: 1,
      "co-leader": 2,
      veteran: 3,
      member: 4,
      recruit: 5,
    };
    return (roleOrder[a.role] || 99) - (roleOrder[b.role] || 99);
  });

  if (loading || !faction) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <Link href="/factions">
        <Button
          variant="ghost"
          className="mb-6 text-gray-300 hover:text-white hover:bg-slate-800"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Kembali ke Daftar Fraksi
        </Button>
      </Link>

      {/* Faction Header */}
      <div className="mb-8">
        <div className="flex flex-col lg:flex-row items-center lg:items-start gap-6">
          {/* Left: Logo + Info */}
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6 flex-1">
            {/* Logo */}
            <div className="w-32 h-32 rounded-full overflow-hidden border-4 shrink-0">
              <img
                src={faction.logo}
                alt={faction.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Info */}
            <div className="text-center md:text-left flex-1">
              <div className="flex items-center justify-center md:justify-start gap-3 mb-3">
                <h1 className="text-4xl font-bold text-white">
                  {faction.name}
                </h1>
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
              {faction.description && (
                <p className="text-gray-300 mb-4 max-w-2xl">
                  {faction.description}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                <Badge className="bg-slate-700 text-white">
                  {getTypeLabel(faction.type)}
                </Badge>
                <Badge className="bg-red-600 text-white">
                  <Users className="w-4 h-4 mr-1" />
                  {factionMembers.length} Anggota
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLike}
                  className={`${
                    isLiked
                      ? "bg-red-600 border-red-600 text-white hover:bg-red-700"
                      : "bg-slate-800 border-gray-600 text-gray-300 hover:bg-slate-700 hover:text-white"
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 mr-1 ${isLiked ? "fill-current" : ""}`}
                  />
                  {likeCount} Suka
                </Button>
              </div>
            </div>
          </div>

          {/* Right: Transfer History Card */}
          <Card className="bg-slate-900 border-slate-700 hover:border-red-600 transition-all duration-300 w-full lg:w-auto shrink-0">
            <CardContent className="p-5">
              <div className="flex flex-col items-center text-center">
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center mb-3">
                  <ArrowRightLeft className="w-5 h-5 text-red-500" />
                </div>
                <h2 className="text-lg font-bold text-white mb-1">
                  Riwayat Transfer
                </h2>
                <p className="text-gray-400 text-sm mb-4">
                  {transferCount} transfer tercatat untuk fraksi ini
                </p>
                <Link href={`/factions/${id}/transfers`}>
                  <Button
                    size="sm"
                    className="bg-red-600 hover:bg-red-700 text-white"
                  >
                    <ArrowRightLeft className="w-4 h-4 mr-2" />
                    Lihat Riwayat
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Members Grid */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-6">Daftar Anggota</h2>

        {sortedMembers.length === 0 ? (
          <Card className="bg-slate-900 border-slate-700">
            <CardContent className="py-12 text-center">
              <p className="text-gray-400">Belum ada anggota di fraksi ini</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {sortedMembers.map((member: Member) => (
              <Card
                key={member.id}
                className="border-slate-700 hover:border-red-600 transition-all duration-300 relative overflow-hidden"
                style={{
                  aspectRatio: "1 / 1",
                }}
              >
                {/* Blurred Background */}
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage:
                      "url('/file_00000000709c7208ab17084e8d80f3f3.png')",
                    backgroundSize: "contain",
                    backgroundPosition: "center",
                    backgroundRepeat: "no-repeat",
                    filter: "blur(2px)",
                  }}
                />
                <div className="absolute inset-0 bg-slate-900/70" />
                <div className="absolute inset-0 flex flex-col items-center justify-center z-10 p-4">
                  <Avatar className="w-24 h-36 mb-3 ring-0 border-0">
                    <AvatarImage
                      src={member.avatar || "/default-avatar.png"}
                      alt={member.name}
                      className="ring-0 border-0"
                    />
                    <AvatarFallback className="bg-slate-800 text-white text-lg ring-0 border-0">
                      {member.name
                        ?.split(" ")
                        .map((n: string) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <CardTitle className="text-white text-lg text-center">
                    {member.name}
                  </CardTitle>
                  {member.role && (
                    <Badge className={getRoleColor(member.role)}>
                      {getRoleLabel(member.role)}
                    </Badge>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
