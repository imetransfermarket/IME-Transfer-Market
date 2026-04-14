"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Eye } from "lucide-react";

interface Faction {
  id: string;
  name: string;
  logo: string;
  type: string;
  color: string;
  memberCount: number;
}

interface FactionListProps {
  factions: Faction[];
}

const factionCategories = [
  { id: "all", name: "Semua" },
  { id: "high_tables", name: "High Tables" },
  { id: "mafia", name: "Mafia" },
  { id: "cs", name: "CS" },
  { id: "official", name: "Official" },
  { id: "unofficial", name: "Unofficial" },
  { id: "family", name: "Family" },
];

export function FactionList({ factions }: FactionListProps) {
  const [activeTab, setActiveTab] = useState("all");
  const tabsListRef = useRef<HTMLDivElement>(null);

  const filteredFactions = factions;

  const categorizedFactions = {
    all: filteredFactions,
    high_tables: filteredFactions.filter((f) => f.type === "high_tables"),
    mafia: filteredFactions.filter((f) => f.type === "mafia"),
    cs: filteredFactions.filter((f) => f.type === "cs"),
    official: filteredFactions.filter((f) => f.type === "official"),
    unofficial: filteredFactions.filter((f) => f.type === "unofficial"),
    family: filteredFactions.filter((f) => f.type === "family"),
  };

  return (
    <div className="space-y-6">
      <Tabs
        defaultValue="all"
        value={activeTab}
        onValueChange={setActiveTab}
        className="w-full"
      >
        <TabsList
          ref={tabsListRef}
          className="bg-slate-900 border border-slate-700 w-full flex flex-row flex-nowrap overflow-x-auto gap-2 p-2 h-auto scrollbar-hide justify-start items-center scroll-smooth"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {factionCategories.map((category) => (
            <TabsTrigger
              key={category.id}
              value={category.id}
              className="data-[state=active]:bg-red-600 data-[state=active]:text-white text-gray-300 hover:text-white flex items-center gap-1 md:gap-2 whitespace-nowrap px-2 md:px-3 py-1.5 md:py-2 text-xs md:text-sm shrink-0"
            >
              <span className="text-xs md:text-sm">{category.name}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {factionCategories.map((category) => (
          <TabsContent key={category.id} value={category.id} className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {categorizedFactions[
                category.id as keyof typeof categorizedFactions
              ]?.map((faction) => (
                <Link key={faction.id} href={`/factions/${faction.id}`}>
                  <Card className="bg-slate-900 border border-slate-500 hover:border-red-600 transition-all duration-300 hover:transform hover:scale-105 cursor-pointer h-full">
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-16 h-16 rounded-full overflow-hidden border-2 shrink-0">
                          <img
                            src={faction.logo || "/default-faction.png"}
                            alt={faction.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <CardTitle className="text-white text-lg">
                          {faction.name}
                        </CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between">
                        <Badge className="bg-slate-800 text-white">
                          {faction.memberCount} Anggota
                        </Badge>
                        <div className="flex items-center text-red-500 hover:text-red-400 transition-colors">
                          <Eye className="w-4 h-4 mr-1" />
                          <span className="text-sm">Lihat Detail</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
            {categorizedFactions[
              category.id as keyof typeof categorizedFactions
            ]?.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                Tidak ada fraksi dalam kategori ini
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
