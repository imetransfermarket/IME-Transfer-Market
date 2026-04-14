"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Users, ArrowRightLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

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

interface FactionTabsProps {
  members: Member[];
  transfers: Transfer[];
  factionId: string;
  factionName: string;
  memberCount: number;
  transferCount: number;
}

const getRoleBadgeStyle = (role: string) => {
  switch (role) {
    case "leader":
      return "bg-red-600 text-white";
    case "co-leader":
      return "bg-orange-600 text-white";
    case "veteran":
      return "bg-blue-600 text-white";
    case "member":
      return "bg-green-600 text-white";
    case "recruit":
      return "bg-gray-600 text-white";
    default:
      return "bg-slate-600 text-white";
  }
};

const getRoleLabel = (role: string) => {
  switch (role) {
    case "leader":
      return "Leader";
    case "co-leader":
      return "Co-Leader";
    case "veteran":
      return "Veteran";
    case "member":
      return "Member";
    case "recruit":
      return "Recruit";
    default:
      return role;
  }
};

export function FactionTabs({
  members,
  transfers,
  factionId,
  factionName,
  memberCount,
  transferCount,
}: FactionTabsProps) {
  const [activeTab, setActiveTab] = useState("overview");

  const sortedMembers = members.sort((a: Member, b: Member) => {
    const roleOrder: Record<string, number> = {
      leader: 1,
      "co-leader": 2,
      veteran: 3,
      member: 4,
      recruit: 5,
    };
    return (roleOrder[a.role] || 99) - (roleOrder[b.role] || 99);
  });

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="grid w-full grid-cols-3 bg-slate-800">
        <TabsTrigger
          value="overview"
          className="data-[state=active]:bg-red-600 data-[state=active]:text-white text-gray-300"
        >
          Overview
        </TabsTrigger>
        <TabsTrigger
          value="members"
          className="data-[state=active]:bg-red-600 data-[state=active]:text-white text-gray-300"
        >
          Anggota ({memberCount})
        </TabsTrigger>
        <TabsTrigger
          value="transfers"
          className="data-[state=active]:bg-red-600 data-[state=active]:text-white text-gray-300"
        >
          Transfer ({transferCount})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="mt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Members Preview */}
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white flex items-center">
                  <Users className="w-5 h-5 mr-2 text-red-500" />
                  Anggota Terbaru
                </h3>
                <button
                  onClick={() => setActiveTab("members")}
                  className="text-red-500 hover:text-red-400 text-sm flex items-center"
                >
                  Lihat Semua
                  <ArrowRight className="w-4 h-4 ml-1" />
                </button>
              </div>

              {sortedMembers.slice(0, 5).map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between py-2 border-b border-slate-700 last:border-0"
                >
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={member.avatar} />
                      <AvatarFallback className="bg-slate-600 text-white text-xs">
                        {member.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-gray-300">{member.name}</span>
                  </div>
                  <Badge className={getRoleBadgeStyle(member.role)}>
                    {getRoleLabel(member.role)}
                  </Badge>
                </div>
              ))}

              {sortedMembers.length === 0 && (
                <p className="text-gray-500 text-center py-4">
                  Belum ada anggota
                </p>
              )}
            </CardContent>
          </Card>

          {/* Transfers Preview */}
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white flex items-center">
                  <ArrowRightLeft className="w-5 h-5 mr-2 text-red-500" />
                  Transfer Terbaru
                </h3>
                <button
                  onClick={() => setActiveTab("transfers")}
                  className="text-red-500 hover:text-red-400 text-sm flex items-center"
                >
                  Lihat Semua
                  <ArrowRight className="w-4 h-4 ml-1" />
                </button>
              </div>

              {transfers.slice(0, 5).map((transfer) => (
                <div
                  key={transfer.id}
                  className="py-2 border-b border-slate-700 last:border-0"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300 font-medium">
                      {transfer.player_name}
                    </span>
                    <Badge
                      className={
                        transfer.status === "completed"
                          ? "bg-green-600 text-white"
                          : transfer.status === "pending"
                          ? "bg-yellow-600 text-white"
                          : "bg-red-600 text-white"
                      }
                    >
                      {transfer.status}
                    </Badge>
                  </div>
                  <div className="text-sm text-gray-500 mt-1">
                    {transfer.from_faction_name || "Free Agent"} →{" "}
                    {transfer.to_faction_name || "Free Agent"}
                  </div>
                </div>
              ))}

              {transfers.length === 0 && (
                <p className="text-gray-500 text-center py-4">
                  Belum ada transfer
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      <TabsContent value="members" className="mt-6">
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <Users className="w-5 h-5 mr-2 text-red-500" />
              Daftar Anggota ({memberCount})
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sortedMembers.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-4 bg-slate-900 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={member.avatar} />
                      <AvatarFallback className="bg-slate-600 text-white">
                        {member.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-white font-medium">{member.name}</p>
                      <Badge
                        className={`${getRoleBadgeStyle(member.role)} text-xs`}
                      >
                        {getRoleLabel(member.role)}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {sortedMembers.length === 0 && (
              <p className="text-gray-500 text-center py-8">
                Belum ada anggota
              </p>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="transfers" className="mt-6">
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <ArrowRightLeft className="w-5 h-5 mr-2 text-red-500" />
              Riwayat Transfer ({transferCount})
            </h3>

            <div className="space-y-4">
              {transfers.map((transfer) => (
                <div
                  key={transfer.id}
                  className="p-4 bg-slate-900 rounded-lg border border-slate-700"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div>
                        <p className="text-white font-medium">
                          {transfer.player_name}
                        </p>
                        <p className="text-sm text-gray-400">
                          {new Date(transfer.transfer_date).toLocaleDateString(
                            "id-ID",
                            {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            }
                          )}
                        </p>
                      </div>
                    </div>
                    <Badge
                      className={
                        transfer.status === "completed"
                          ? "bg-green-600 text-white"
                          : transfer.status === "pending"
                          ? "bg-yellow-600 text-white"
                          : "bg-red-600 text-white"
                      }
                    >
                      {transfer.status}
                    </Badge>
                  </div>

                  <div className="flex items-center mt-3 text-sm">
                    <span className="text-gray-400">
                      {transfer.from_faction_name || "Free Agent"}
                    </span>
                    <ArrowRight className="w-4 h-4 mx-3 text-red-500" />
                    <span className="text-gray-400">
                      {transfer.to_faction_name || "Free Agent"}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {transfers.length === 0 && (
              <p className="text-gray-500 text-center py-8">
                Belum ada transfer
              </p>
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
