"use client";

import { useState, useEffect, use } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeft,
  ArrowRightLeft,
  ArrowRight,
  UserPlus,
  UserMinus,
} from "lucide-react";

interface FactionTransfersPageProps {
  params: Promise<{
    id: string;
  }>;
}

interface Transfer {
  id: string;
  player_name: string;
  player_avatar?: string;
  from_faction_id: string | null;
  to_faction_id: string | null;
  type: string;
  timestamp: string;
  description?: string;
}

interface Faction {
  id: string;
  name: string;
  logo: string;
  type: string;
  color: string;
}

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

export default function FactionTransfersPage({
  params,
}: FactionTransfersPageProps) {
  const { id } = use(params);
  const [faction, setFaction] = useState<Faction | null>(null);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [activeTab, setActiveTab] = useState("all");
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

        // Fetch transfers for this faction (both in and out)
        const { data: transfersData } = await supabase
          .from("transfers")
          .select("*")
          .or(`from_faction_id.eq.${id},to_faction_id.eq.${id}`)
          .order("timestamp", { ascending: false });

        setTransfers(transfersData || []);
      } catch (error) {
        console.error("Error fetching transfers:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const categorizedTransfers = {
    all: transfers,
    in: transfers.filter((t) => t.to_faction_id === id),
    out: transfers.filter((t) => t.from_faction_id === id),
  };

  const getTransferCount = (category: string) => {
    return (
      categorizedTransfers[category as keyof typeof categorizedTransfers]
        ?.length || 0
    );
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getTransferIcon = (transfer: Transfer) => {
    if (transfer.to_faction_id === id) {
      return <UserPlus className="w-5 h-5 text-green-400" />;
    }
    return <UserMinus className="w-5 h-5 text-red-400" />;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center text-gray-400">Loading...</div>
      </div>
    );
  }

  if (!faction) {
    return notFound();
  }

  const filteredTransfers =
    categorizedTransfers[activeTab as keyof typeof categorizedTransfers] ||
    transfers;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <Link href={`/factions/${id}`}>
          <Button
            variant="ghost"
            className="mb-4 text-gray-300 hover:text-white hover:bg-slate-800"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali ke Detail Fraksi
          </Button>
        </Link>

        <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
          {/* Logo */}
          <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-slate-700">
            <img
              src={faction.logo}
              alt={faction.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Info */}
          <div className="text-center md:text-left">
            <h1 className="text-3xl font-bold text-white mb-2">
              Riwayat Transfer
            </h1>
            <div className="flex items-center justify-center md:justify-start gap-3">
              <span className="text-xl text-white">{faction.name}</span>
              <Badge className="bg-slate-700 text-white">
                {getTypeLabel(faction.type)}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
        <TabsList className="bg-slate-900 border-slate-700">
          <TabsTrigger
            value="all"
            className="text-gray-300 data-[state=active]:bg-red-600 data-[state=active]:text-white"
          >
            <ArrowRightLeft className="w-4 h-4 mr-2" />
            Semua ({getTransferCount("all")})
          </TabsTrigger>
          <TabsTrigger
            value="in"
            className="text-gray-300 data-[state=active]:bg-green-600 data-[state=active]:text-white"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Masuk ({getTransferCount("in")})
          </TabsTrigger>
          <TabsTrigger
            value="out"
            className="text-gray-300 data-[state=active]:bg-red-600 data-[state=active]:text-white"
          >
            <UserMinus className="w-4 h-4 mr-2" />
            Keluar ({getTransferCount("out")})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Transfers List */}
      {filteredTransfers.length === 0 ? (
        <Card className="bg-slate-900 border-slate-700">
          <CardContent className="py-12 text-center">
            <ArrowRightLeft className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">
              Belum Ada Transfer
            </h3>
            <p className="text-gray-400">
              {activeTab === "all"
                ? "Belum ada riwayat transfer untuk fraksi ini"
                : activeTab === "in"
                  ? "Belum ada player yang masuk ke fraksi ini"
                  : "Belum ada player yang keluar dari fraksi ini"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredTransfers.map((transfer) => (
            <Card
              key={transfer.id}
              className="bg-slate-900 border-slate-700 hover:border-red-600 transition-all duration-300"
            >
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {/* Icon */}
                    <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center">
                      {getTransferIcon(transfer)}
                    </div>

                    {/* Player Avatar */}
                    <div className="w-12 h-16 rounded-lg overflow-hidden bg-slate-800 shrink-0">
                      <img
                        src={transfer.player_avatar || "/default-avatar.png"}
                        alt={transfer.player_name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Transfer Info */}
                    <div>
                      <p className="text-white font-semibold text-lg">
                        {transfer.player_name}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-gray-400 mt-1">
                        <span>
                          {transfer.from_faction_id === id
                            ? "Fraksi Ini"
                            : transfer.from_faction_id
                              ? "Fraksi Lain"
                              : "Non Fraksi"}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                        <span>
                          {transfer.to_faction_id === id
                            ? "Fraksi Ini"
                            : transfer.to_faction_id
                              ? "Fraksi Lain"
                              : "Non Fraksi"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Status Badge */}
                    <Badge
                      className={
                        transfer.type === "Done Deal"
                          ? "bg-green-600 text-white"
                          : transfer.type === "Out"
                            ? "bg-red-600 text-white"
                            : "bg-blue-600 text-white"
                      }
                    >
                      {transfer.type}
                    </Badge>

                    {/* Date */}
                    <div className="text-right">
                      <p className="text-gray-400 text-sm">
                        {formatDate(transfer.timestamp)}
                      </p>
                    </div>
                  </div>
                </div>

                {transfer.description && (
                  <div className="mt-4 pt-4 border-t border-slate-800">
                    <p className="text-gray-400 text-sm">
                      {transfer.description}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
