"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { FactionIcon } from "./landing/faction-icon";
import { ArrowRightLeft, Clock, ArrowRight, ArrowLeft } from "lucide-react";
import Link from "next/link";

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

const transferCategories = [
  { id: "all", name: "Semua", icon: ArrowRightLeft },
  { id: "in", name: "Masuk", icon: ArrowRight },
  { id: "out", name: "Keluar", icon: ArrowLeft },
  { id: "rumor", name: "Rumor", icon: Clock },
];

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
      return "Selesai";
    case "Farewell":
      return "Perpisahan";
    case "Out":
      return "Keluar";
    case "In":
      return "Masuk";
    case "Loan":
      return "Pinjam";
    default:
      return type;
  }
};

const formatDateTime = (timestamp: string) => {
  const date = new Date(timestamp);
  return {
    date: date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    time: date.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
};

interface TransferListProps {
  transfers: Transfer[];
  factions: Record<string, Faction>;
}

function TransferCard({
  transfer,
  factions,
}: {
  transfer: Transfer;
  factions: Record<string, Faction>;
}) {
  const getFactionDisplay = (factionId: string | null) => {
    if (!factionId) return { name: "None", logo: null };
    const faction = factions[factionId];
    return faction || { name: "Unknown", logo: null };
  };

  const fromDisplay = getFactionDisplay(transfer.from_faction_id);
  const toDisplay = getFactionDisplay(transfer.to_faction_id);

  return (
    <Card className="bg-slate-900 border-slate-700 hover:border-red-600 transition-all duration-300">
      <CardContent className="p-4 md:p-6">
        <div className="flex flex-col md:flex-row gap-4 md:gap-6">
          {/* Player Info */}
          <div className="flex items-center gap-3 md:w-1/3">
            <Avatar className="w-12 h-12 md:w-14 md:h-14">
              <AvatarImage src={transfer.player_avatar} />
              <AvatarFallback className="bg-slate-600 text-white text-lg">
                {transfer.player_name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold text-white text-base md:text-lg">
                {transfer.player_name}
              </h3>
              {transfer.description && (
                <p className="text-sm text-gray-400 line-clamp-1">
                  {transfer.description}
                </p>
              )}
            </div>
          </div>

          {/* Transfer Path */}
          <div className="flex items-center justify-center gap-3 md:w-1/3">
            <div className="text-center">
              <FactionIcon
                logo={fromDisplay.logo}
                name={fromDisplay.name}
                className="w-10 h-10 mx-auto mb-1"
              />
              <p className="text-xs text-gray-400">{fromDisplay.name}</p>
            </div>

            <ArrowRight className="w-5 h-5 text-red-500" />

            <div className="text-center">
              <FactionIcon
                logo={toDisplay.logo}
                name={toDisplay.name}
                className="w-10 h-10 mx-auto mb-1"
              />
              <p className="text-xs text-gray-400">{toDisplay.name}</p>
            </div>
          </div>

          {/* Status & Time */}
          <div className="flex flex-col items-end justify-center gap-2 md:w-1/3">
            <Badge className={getTransferTypeColor(transfer.type)}>
              {getTransferTypeLabel(transfer.type)}
            </Badge>
            <div className="text-right text-xs text-gray-500">
              <p>{formatDateTime(transfer.timestamp).date}</p>
              <p>{formatDateTime(transfer.timestamp).time}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function TransferList({ transfers, factions }: TransferListProps) {
  const [activeTab, setActiveTab] = useState("all");

  // Categorize transfers
  const categorizedTransfers = {
    all: transfers,
    in: transfers.filter((t) => t.type === "In" || t.type === "Done Deal"),
    out: transfers.filter((t) => t.type === "Out" || t.type === "Farewell"),
    rumor: transfers.filter((t) => t.type === "Rumor"),
  };

  const filteredTransfers =
    categorizedTransfers[activeTab as keyof typeof categorizedTransfers] || [];

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList
        className="bg-slate-900 border border-slate-700 w-full flex flex-nowrap overflow-x-auto gap-2 p-2 h-auto scrollbar-hide justify-start items-center"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {transferCategories.map((category) => {
          const Icon = category.icon;
          return (
            <TabsTrigger
              key={category.id}
              value={category.id}
              className="data-[state=active]:bg-red-600 data-[state=active]:text-white text-gray-300 hover:text-white flex items-center gap-1 md:gap-2 whitespace-nowrap px-2 md:px-3 py-1.5 md:py-2 text-xs md:text-sm shrink-0"
            >
              <Icon className="w-3.5 h-3.5 md:w-4 md:h-4" />
              <span className="hidden md:inline">{category.name}</span>
              <span className="md:hidden text-[10px]">{category.name}</span>
            </TabsTrigger>
          );
        })}
      </TabsList>

      <TabsContent value={activeTab} className="mt-6">
        <div className="space-y-4">
          {filteredTransfers.map((transfer) => (
            <TransferCard
              key={transfer.id}
              transfer={transfer}
              factions={factions}
            />
          ))}
        </div>

        {filteredTransfers.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400">
              Tidak ada transfer dalam kategori ini
            </p>
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}
