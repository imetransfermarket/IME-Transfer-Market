"use client";

import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Eye, Edit, Trash2 } from "lucide-react";
import { Faction } from "../types";

interface FactionListProps {
  factions: Faction[];
  loading: boolean;
  onEdit: (faction: Faction) => void;
  onDelete: (factionId: string) => void;
}

export function FactionList({
  factions,
  loading,
  onEdit,
  onDelete,
}: FactionListProps) {
  if (loading) {
    return (
      <CardContent>
        <div className="text-center py-8 text-gray-400">Loading...</div>
      </CardContent>
    );
  }

  if (factions.length === 0) {
    return (
      <CardContent>
        <div className="text-center py-8 text-gray-400">
          Belum ada fraksi. Klik &quot;Tambah&quot; untuk menambahkan fraksi
          baru.
        </div>
      </CardContent>
    );
  }

  return (
    <CardContent>
      <div className="space-y-3 max-h-100 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
        {factions.map((faction) => (
          <div
            key={faction.id}
            className="flex items-center justify-between p-3 bg-slate-800 rounded-lg"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden border-2 shrink-0">
                <img
                  src={faction.logo}
                  alt={faction.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/default-faction.png";
                  }}
                />
              </div>
              <div>
                <p className="text-white font-medium">{faction.name}</p>
                <p className="text-gray-400 text-sm">{faction.type}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-400 hover:text-white"
              >
                <Eye className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-blue-500 hover:text-blue-400"
                onClick={() => onEdit(faction)}
              >
                <Edit className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-red-500 hover:text-red-400"
                onClick={() => onDelete(faction.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </CardContent>
  );
}
