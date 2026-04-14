"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/lib/supabase";
import {
  UserPlus,
  Plus,
  ArrowRightLeft,
  ArrowRight,
  Edit,
  Trash2,
  Ban,
} from "lucide-react";

interface Faction {
  id: string;
  name: string;
}

interface Transfer {
  id: string;
  player_name: string;
  player_avatar?: string;
  description?: string;
  from_faction_id: string;
  to_faction_id: string;
  type: string;
  timestamp: string;
}

export function TransferManagement() {
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [factions, setFactions] = useState<Faction[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingTransfer, setEditingTransfer] = useState<Transfer | null>(null);
  const [playerPhoto, setPlayerPhoto] = useState<string | null>(null);
  const [playerName, setPlayerName] = useState("");
  const [playerDescription, setPlayerDescription] = useState("");
  const [fromFaction, setFromFaction] = useState("");
  const [toFaction, setToFaction] = useState("");
  const [transferType, setTransferType] = useState("Done Deal");
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const { data: factionsData } = await supabase
      .from("factions")
      .select("id, name")
      .order("name");

    const { data: transfersData } = await supabase
      .from("transfers")
      .select("*")
      .order("timestamp", { ascending: false });

    if (factionsData) setFactions(factionsData);
    if (transfersData) setTransfers(transfersData);
    setLoading(false);
  };

  const resetForm = () => {
    setPlayerName("");
    setPlayerDescription("");
    setPlayerPhoto(null);
    setFromFaction("");
    setToFaction("");
    setTransferType("Done Deal");
    setIsEditMode(false);
    setEditingTransfer(null);
  };

  const handleOpenCreate = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (transfer: Transfer) => {
    setIsEditMode(true);
    setEditingTransfer(transfer);
    setPlayerName(transfer.player_name);
    setPlayerDescription(transfer.description || "");
    setPlayerPhoto(transfer.player_avatar || null);
    setFromFaction(transfer.from_faction_id || "none");
    setToFaction(transfer.to_faction_id || "none");
    setTransferType(transfer.type || "Done Deal");
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const validateForm = () => {
    if (!playerName.trim()) {
      toast.error("Nama player wajib diisi!");
      return false;
    }
    if (!fromFaction) {
      toast.error("Geng lama wajib dipilih!");
      return false;
    }
    if (!toFaction) {
      toast.error("Geng baru wajib dipilih!");
      return false;
    }
    return true;
  };

  const factionOptions = [
    { id: "none", name: "Non Fraksi" },
    ...factions.map((f) => ({ id: f.id, name: f.name })),
  ];

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPlayerPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;
    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      const fromFactionId = fromFaction === "none" ? null : fromFaction;
      const toFactionId = toFaction === "none" ? null : toFaction;

      if (isEditMode && editingTransfer) {
        const oldToFactionId = editingTransfer.to_faction_id;

        // If data changed, create NEW transfer record (keeping history)
        const hasChanged =
          playerName !== editingTransfer.player_name ||
          fromFactionId !== editingTransfer.from_faction_id ||
          toFactionId !== editingTransfer.to_faction_id ||
          transferType !== editingTransfer.type ||
          playerDescription !== (editingTransfer.description || "");

        if (
          hasChanged ||
          (playerPhoto && playerPhoto !== editingTransfer.player_avatar)
        ) {
          console.log("Creating new transfer record for history...", {
            from: oldToFactionId,
            to: toFactionId,
            playerName,
          });

          // Create NEW transfer record with updated data
          const { error: insertError } = await supabase
            .from("transfers")
            .insert({
              player_name: playerName,
              player_avatar:
                playerPhoto ||
                editingTransfer.player_avatar ||
                "/default-avatar.png",
              description: playerDescription,
              from_faction_id: fromFactionId,
              to_faction_id: toFactionId,
              type: transferType,
            });

          if (insertError) {
            console.error("Error creating new transfer:", insertError);
            toast.error("Gagal membuat transfer baru: " + insertError.message);
            return;
          }

          // If to_faction changed, move player
          if (toFactionId !== oldToFactionId) {
            try {
              // Remove from old to_faction
              if (oldToFactionId) {
                const { error: deleteError } = await supabase
                  .from("members")
                  .delete()
                  .eq("name", playerName)
                  .eq("faction_id", oldToFactionId);

                if (deleteError) {
                  console.error(
                    "Error removing from old faction:",
                    deleteError,
                  );
                } else {
                  console.log(
                    `Removed ${playerName} from faction ${oldToFactionId}`,
                  );
                }
              }

              // Add to new to_faction
              if (toFactionId) {
                const { error: memberInsertError } = await supabase
                  .from("members")
                  .insert({
                    name: playerName,
                    faction_id: toFactionId,
                    status: "Member",
                    avatar:
                      playerPhoto ||
                      editingTransfer.player_avatar ||
                      "/default-karakter.png",
                  });

                if (memberInsertError) {
                  console.error(
                    "Error adding to new faction:",
                    memberInsertError,
                  );
                  toast.error(
                    "Gagal menambahkan ke fraksi baru: " +
                      memberInsertError.message,
                  );
                } else {
                  console.log(`Added ${playerName} to faction ${toFactionId}`);
                }
              }
            } catch (memberError) {
              console.error("Error managing members:", memberError);
            }
          }

          toast.success("Transfer baru berhasil dibuat!");
        } else {
          toast.info("Tidak ada perubahan yang disimpan.");
        }
      } else {
        const { error } = await supabase.from("transfers").insert({
          player_name: playerName,
          player_avatar: playerPhoto || "/default-karakter.png",
          description: playerDescription,
          from_faction_id: fromFactionId,
          to_faction_id: toFactionId,
          type: transferType,
        });

        if (error) {
          console.error("Error creating transfer:", error);
          toast.error("Gagal membuat transfer: " + error.message);
          return;
        }

        // Auto manage members: remove from old faction, add to new faction
        console.log("Managing members...", {
          fromFactionId,
          toFactionId,
          playerName,
        });
        try {
          // Remove player from old faction if exists
          if (fromFactionId) {
            console.log(`Removing ${playerName} from faction ${fromFactionId}`);
            const { error: deleteError } = await supabase
              .from("members")
              .delete()
              .eq("name", playerName)
              .eq("faction_id", fromFactionId);

            if (deleteError) {
              console.error(
                "Error removing member from old faction:",
                deleteError,
              );
            } else {
              console.log(`Removed ${playerName} from old faction`);
            }
          }

          // Add player to new faction
          if (toFactionId) {
            console.log(`Adding ${playerName} to faction ${toFactionId}`);
            const { data: insertData, error: insertError } = await supabase
              .from("members")
              .insert({
                name: playerName,
                faction_id: toFactionId,
                status: "Member",
                avatar: playerPhoto || "/default-avatar.png",
              })
              .select();

            if (insertError) {
              console.error("Error adding member to new faction:", insertError);
              toast.error(
                "Gagal menambahkan member ke fraksi: " + insertError.message,
              );
            } else {
              console.log(`Added ${playerName} to new faction:`, insertData);
            }
          } else {
            console.log("toFactionId is null, skipping member insertion");
          }
        } catch (memberError) {
          console.error("Error managing members:", memberError);
        }

        toast.success(
          "Transfer berhasil dibuat! Player otomatis dipindahkan ke anggota fraksi baru.",
        );
      }

      await new Promise((resolve) => setTimeout(resolve, 500));
      await fetchData();
      handleCloseModal();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (transferId: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus transfer ini?")) return;

    const { error } = await supabase
      .from("transfers")
      .delete()
      .eq("id", transferId);

    if (error) {
      console.error("Error deleting transfer:", error);
      toast.error("Gagal menghapus transfer: " + error.message);
      return;
    }

    await fetchData();
    toast.success("Transfer berhasil dihapus!");
  };

  return (
    <Card className="bg-slate-900 border-slate-700">
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <CardTitle className="text-white text-xl flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-green-500" />
          Kelola Member & Transfer
        </CardTitle>
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button
              className="bg-green-600 hover:bg-green-700 text-white"
              onClick={handleOpenCreate}
            >
              <Plus className="w-4 h-4 mr-2" />
              Tambah Transfer
            </Button>
          </DialogTrigger>
          <DialogContent
            className="bg-slate-900 border-slate-700 text-white max-w-2xl max-h-[90vh] overflow-y-auto"
            onPointerDownOutside={handleCloseModal}
          >
            <DialogHeader>
              <DialogTitle className="text-xl">
                {isEditMode ? "Edit Transfer" : "Tambah Member & Transfer Baru"}
              </DialogTitle>
              <DialogDescription className="text-gray-400">
                {isEditMode
                  ? "Ubah detail transfer yang sudah ada."
                  : "Isi form berikut untuk mencatat transfer member."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="playerPhoto">
                  Foto Karakter{" "}
                  <span className="text-gray-500 text-sm">(Opsional)</span>
                </Label>
                <div className="flex items-center gap-4">
                  {playerPhoto && (
                    <div className="w-16 h-24 rounded-lg overflow-hidden border-2 border-green-600">
                      <img
                        src={playerPhoto}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1">
                    <Input
                      id="playerPhoto"
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="bg-slate-800 border-slate-700 text-white file:bg-green-600 file:text-white file:border-0"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="playerName">Nama Player</Label>
                <Input
                  id="playerName"
                  value={playerName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setPlayerName(e.target.value)
                  }
                  placeholder="Masukkan nama player"
                  className="bg-slate-800 border-slate-700 text-white"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">
                  Deskripsi Singkat (Opsional)
                </Label>
                <Textarea
                  id="description"
                  value={playerDescription}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                    setPlayerDescription(e.target.value)
                  }
                  placeholder="Deskripsi singkat untuk ditampilkan di daftar transfer"
                  className="bg-slate-800 border-slate-700 text-white min-h-20"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="fromFaction">Geng Lama *</Label>
                <Select
                  value={fromFaction}
                  onValueChange={setFromFaction}
                  required
                >
                  <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                    <SelectValue placeholder="Pilih geng lama" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    {factionOptions.map((faction) => (
                      <SelectItem
                        key={faction.id}
                        value={faction.id}
                        className="text-white focus:bg-slate-700"
                      >
                        <div className="flex items-center gap-2">
                          {faction.id === "none" ? (
                            <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center">
                              <Ban className="w-4 h-4 text-gray-400" />
                            </div>
                          ) : (
                            <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-xs">
                              {faction.name.charAt(0)}
                            </div>
                          )}
                          {faction.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-center">
                <ArrowRight className="w-6 h-6 text-gray-500" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="toFaction">Geng Baru *</Label>
                <Select value={toFaction} onValueChange={setToFaction} required>
                  <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                    <SelectValue placeholder="Pilih geng baru" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    {factionOptions.map((faction) => (
                      <SelectItem
                        key={faction.id}
                        value={faction.id}
                        className="text-white focus:bg-slate-700"
                      >
                        <div className="flex items-center gap-2">
                          {faction.id === "none" ? (
                            <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center">
                              <Ban className="w-4 h-4 text-gray-400" />
                            </div>
                          ) : (
                            <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-xs">
                              {faction.name.charAt(0)}
                            </div>
                          )}
                          {faction.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="transferType">Status Transfer *</Label>
                <Select
                  value={transferType}
                  onValueChange={setTransferType}
                  required
                >
                  <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                    <SelectValue placeholder="Pilih status transfer" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem
                      value="Done Deal"
                      className="text-white focus:bg-slate-700"
                    >
                      Done Deal
                    </SelectItem>
                    <SelectItem
                      value="Out"
                      className="text-white focus:bg-slate-700"
                    >
                      Out
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseModal}
                  disabled={isSubmitting}
                  className="border-slate-600 text-gray-300 hover:bg-slate-800"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-green-600 hover:bg-green-700 text-white disabled:opacity-50"
                >
                  {isSubmitting
                    ? "Menyimpan..."
                    : isEditMode
                      ? "Update"
                      : "Simpan & Post Transfer"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8 text-gray-400">Loading...</div>
        ) : transfers.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            Belum ada transfer. Klik "Tambah Transfer" untuk menambahkan.
          </div>
        ) : (
          <div className="space-y-3">
            {transfers.slice(0, 5).map((transfer: Transfer) => (
              <div
                key={transfer.id}
                className="flex items-center justify-between p-3 bg-slate-800 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="text-center min-w-12">
                    <div className="text-xs text-gray-500">
                      {new Date(transfer.timestamp).toLocaleDateString(
                        "id-ID",
                        {
                          day: "numeric",
                          month: "short",
                        },
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-white font-medium">
                      {transfer.player_name}
                    </p>
                    <p className="text-gray-400 text-sm">
                      {factions.find((f) => f.id === transfer.from_faction_id)
                        ?.name || "Non Fraksi"}{" "}
                      →{" "}
                      {factions.find((f) => f.id === transfer.to_faction_id)
                        ?.name || "Non Fraksi"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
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
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-blue-500 hover:text-blue-400"
                    onClick={() => handleOpenEdit(transfer)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-500 hover:text-red-400"
                    onClick={() => handleDelete(transfer.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
