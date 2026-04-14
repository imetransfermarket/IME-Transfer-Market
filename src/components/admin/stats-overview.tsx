"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Users, ArrowRightLeft, Newspaper, Shield } from "lucide-react";
import { supabase } from "@/lib/supabase";

export function StatsOverview() {
  const [stats, setStats] = useState({
    totalFactions: 0,
    totalMembers: 0,
    totalTransfers: 0,
    totalNews: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const [
      { count: factionsCount },
      { count: membersCount },
      { count: transfersCount },
      { count: newsCount },
    ] = await Promise.all([
      supabase.from("factions").select("*", { count: "exact", head: true }),
      supabase.from("members").select("*", { count: "exact", head: true }),
      supabase.from("transfers").select("*", { count: "exact", head: true }),
      supabase.from("news").select("*", { count: "exact", head: true }),
    ]);

    setStats({
      totalFactions: factionsCount || 0,
      totalMembers: membersCount || 0,
      totalTransfers: transfersCount || 0,
      totalNews: newsCount || 0,
    });
  };

  const statCards = [
    {
      label: "Total Fraksi",
      value: stats.totalFactions,
      icon: Shield,
      iconColor: "text-blue-500",
    },
    {
      label: "Total Anggota",
      value: stats.totalMembers,
      icon: Users,
      iconColor: "text-green-500",
    },
    {
      label: "Total Transfer",
      value: stats.totalTransfers,
      icon: ArrowRightLeft,
      iconColor: "text-yellow-500",
    },
    {
      label: "Total Berita",
      value: stats.totalNews,
      icon: Newspaper,
      iconColor: "text-purple-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statCards.map((stat) => (
        <Card key={stat.label} className="bg-slate-900 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">{stat.label}</p>
                <p className="text-3xl font-bold text-white">{stat.value}</p>
              </div>
              <stat.icon className={`w-8 h-8 ${stat.iconColor}`} />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
