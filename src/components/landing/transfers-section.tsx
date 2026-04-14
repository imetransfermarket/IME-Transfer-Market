import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SafeImage } from "./safe-image";
import { FactionIcon } from "./faction-icon";
import { ArrowRightLeft, Clock, ArrowRight } from "lucide-react";

interface Transfer {
  id: string;
  player_name: string;
  player_avatar?: string;
  from_faction_id: string | null;
  to_faction_id: string | null;
  type: string;
  timestamp: string;
}

interface Faction {
  id: string;
  name: string;
  logo: string;
}

interface TransfersSectionProps {
  transfers: Transfer[];
  factions: Record<string, Faction>;
  loading?: boolean;
}

const getTransferTypeColor = (type: string) => {
  switch (type) {
    case "Done Deal":
      return "bg-green-600 text-white";
    case "Farewell":
      return "bg-yellow-600 text-white";
    case "Out":
      return "bg-red-600 text-white";
    case "In":
      return "bg-blue-600 text-white";
    case "Loan":
      return "bg-purple-600 text-white";
    default:
      return "bg-gray-600 text-white";
  }
};

const getTransferTypeLabel = (type: string) => {
  switch (type) {
    case "Done Deal":
      return "Done Deal";
    case "Farewell":
      return "Perpisahan";
    case "Out":
      return "Out";
    case "In":
      return "In";
    case "Loan":
      return "Loan";
    default:
      return type;
  }
};

export function TransfersSection({
  transfers,
  factions,
  loading,
}: TransfersSectionProps) {
  const getFactionDisplay = (factionId: string | null) => {
    if (!factionId) return { name: "None", logo: null };
    const faction = factions[factionId];
    return faction || { name: "Unknown", logo: null };
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-3 text-xl">
          <ArrowRightLeft className="w-6 h-6 text-red-500" />
          Transfer Terbaru
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-20 bg-slate-700 rounded animate-pulse"
              />
            ))}
          </div>
        ) : transfers.length === 0 ? (
          <p className="text-gray-400 text-center py-8">
            Belum ada transfer terbaru
          </p>
        ) : (
          <div className="space-y-4">
            {transfers.slice(0, 5).map((transfer) => {
              const fromDisplay = getFactionDisplay(transfer.from_faction_id);
              const toDisplay = getFactionDisplay(transfer.to_faction_id);

              return (
                <div
                  key={transfer.id}
                  className="flex items-center gap-4 p-4 bg-slate-900/50 rounded-lg border border-slate-700/50 hover:border-red-600/50 transition-all"
                >
                  {/* Player Avatar */}
                  <Avatar className="w-12 h-12 border-2 border-slate-600 shrink-0">
                    <AvatarImage
                      src={transfer.player_avatar || "/default-avatar.png"}
                      alt={transfer.player_name}
                    />
                    <AvatarFallback className="bg-slate-700 text-white text-sm">
                      {transfer.player_name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="text-white font-semibold truncate">
                        {transfer.player_name}
                      </h4>
                      <Badge className={getTransferTypeColor(transfer.type)}>
                        {getTransferTypeLabel(transfer.type)}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <FactionIcon
                          logo={fromDisplay.logo}
                          name={fromDisplay.name}
                          className="w-6 h-6"
                        />
                        <span className="text-gray-400">
                          {fromDisplay.name}
                        </span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-red-500 shrink-0" />
                      <div className="flex items-center gap-2">
                        <FactionIcon
                          logo={toDisplay.logo}
                          name={toDisplay.name}
                          className="w-6 h-6"
                        />
                        <span className="text-gray-400">{toDisplay.name}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
                      <Clock className="w-3 h-3" />
                      {new Date(transfer.timestamp).toLocaleDateString(
                        "id-ID",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        },
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <Link href="/transfers" className="mt-4 block">
          <Button
            variant="outline"
            className="w-full border-orange-600 text-orange-500 hover:bg-orange-600 hover:text-white"
          >
            Lihat Semua Transfer
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
