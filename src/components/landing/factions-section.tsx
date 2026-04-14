import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Users,
  Heart,
  TrendingUp,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Minus,
} from "lucide-react";

interface Faction {
  id: string;
  name: string;
  logo: string;
  type: string;
  color: string;
  memberCount: number;
  likeCount: number;
  previousRank?: number | null;
  trend?: "up" | "down" | "same";
}

interface FactionsSectionProps {
  factions: Faction[];
  loading?: boolean;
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

export function FactionsSection({ factions, loading }: FactionsSectionProps) {
  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-3 text-xl">
          <TrendingUp className="w-6 h-6 text-green-500" />
          Faksi Populer
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-16 bg-slate-700 rounded animate-pulse"
              />
            ))}
          </div>
        ) : factions.length === 0 ? (
          <p className="text-gray-400 text-center py-8">
            Belum ada data fraksi
          </p>
        ) : (
          <div className="space-y-3">
            {factions.slice(0, 5).map((faction, index) => (
              <Link key={faction.id} href={`/factions/${faction.id}`}>
                <div className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-lg border border-slate-700/50 hover:border-green-600/50 transition-all group">
                  {/* Rank */}
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      index === 0
                        ? "bg-yellow-500 text-white"
                        : index === 1
                          ? "bg-gray-400 text-gray-900"
                          : index === 2
                            ? "bg-amber-600 text-white"
                            : "bg-slate-700 text-gray-300"
                    }`}
                  >
                    #{index + 1}
                  </div>

                  {/* Logo */}
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-slate-600">
                    <img
                      src={faction.logo || "/default-faction.png"}
                      alt={faction.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-white font-semibold truncate group-hover:text-green-500 transition-colors">
                      {faction.name}
                    </h4>
                    <div className="flex items-center gap-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {faction.memberCount}
                      </span>
                      <span className="flex items-center gap-1">
                        <Heart className="w-3 h-3" />
                        {faction.likeCount}
                      </span>
                    </div>
                  </div>

                  {/* Trend */}
                  {faction.trend && (
                    <div className="flex items-center gap-1">
                      {faction.trend === "up" && (
                        <ArrowUp className="w-4 h-4 text-green-500" />
                      )}
                      {faction.trend === "down" && (
                        <ArrowDown className="w-4 h-4 text-red-500" />
                      )}
                      {faction.trend === "same" && (
                        <Minus className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
        <Link href="/leaderboard" className="mt-4 block">
          <Button
            variant="outline"
            className="w-full border-orange-600 text-orange-500 hover:bg-orange-600 hover:text-white"
          >
            Lihat Leaderboard
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
