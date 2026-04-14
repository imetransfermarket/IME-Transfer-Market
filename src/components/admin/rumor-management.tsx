"use client";

import { useState, useEffect } from "react";
import { notifyNewRumor } from "@/lib/discord-webhook";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ArrowRightLeft, Eye, Trash2, Plus, FileText, X } from "lucide-react";

interface Faction {
  id: string;
  name: string;
  logo: string;
}

interface Rumor {
  id: string;
  player_name: string;
  player_photo: string | null;
  target_faction_id: string;
  percentage: number;
  status: string;
  related_news_id: string | null;
  created_at: string;
  factions: { name: string };
}

const newsTemplates = [
  {
    id: "breaking",
    name: "Breaking News",
    title: (player: string, faction: string) =>
      `BREAKING: ${player} Sedang dalam pembicaraan dengan ${faction}`,
    summary: (player: string, faction: string, percentage: number) =>
      `Kabar terbaru menyebutkan bahwa ${player} tengah dalam pembicaraan serius dengan ${faction}. Kesepakatan dilaporkan sudah mencapai ${percentage}% dan bisa segera diumumkan.`,
    content: (player: string, faction: string, percentage: number) =>
      `Berdasarkan sumber terpercaya, ${player} saat ini sedang dalam tahap negosiasi lanjutan dengan ${faction}.\n\nProses transfer ini dilaporkan sudah mencapai ${percentage}% kesepakatan. Jika semua berjalan lancar, pengumuman resmi bisa terjadi dalam waktu dekat.\n\nStay tuned untuk update lebih lanjut mengenai rumor transfer ini.`,
    category: "transfer",
  },
  {
    id: "speculation",
    name: "Spekulasi",
    title: (player: string, faction: string) =>
      `Spekulasi: Apakah ${player} akan bergabung dengan ${faction}?`,
    summary: (player: string, faction: string, percentage: number) =>
      `Muncul spekulasi mengenai kemungkinan ${player} bergabung dengan ${faction}. Tingkat rumor mencapai ${percentage}% berdasarkan indikasi terkini.`,
    content: (player: string, faction: string, percentage: number) =>
      `Spekulasi mengenai masa depan ${player} semakin menguat. Berdasarkan informasi yang beredar, ada kemungkinan besar sang player akan berpindah ke ${faction}.\n\nTingkat rumor saat ini berada di angka ${percentage}%. Namun, belum ada konfirmasi resmi dari pihak terkait.\n\nKita tunggu saja perkembangan selanjutnya.`,
    category: "transfer",
  },
  {
    id: "close_deal",
    name: "Deal Hampir Selesai",
    title: (player: string, faction: string) =>
      `Deal Hampir Selesai: ${player} Menuju ${faction}`,
    summary: (player: string, faction: string, percentage: number) =>
      `${player} dilaporkan hampir pasti akan bergabung dengan ${faction}. Tingkat kesepakatan sudah mencapai ${percentage}%.`,
    content: (player: string, faction: string, percentage: number) =>
      `Transfer ${player} ke ${faction} dilaporkan sudah sangat dekat.\n\nKesepakatan personal sudah tercapai dengan tingkat ${percentage}%. Tinggal menunggu pengumuman resmi dari kedua belah pihak.\n\nFans ${faction} bisa mulai bersiap menyambut pemain baru ini!`,
    category: "transfer",
  },
];

export function RumorManagement() {
  const [rumors, setRumors] = useState<Rumor[]>([]);
  const [factions, setFactions] = useState<Faction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isNewsPreviewOpen, setIsNewsPreviewOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [rumorToDelete, setRumorToDelete] = useState<Rumor | null>(null);

  // Form state
  const [playerName, setPlayerName] = useState("");
  const [playerPhoto, setPlayerPhoto] = useState("");
  const [selectedFaction, setSelectedFaction] = useState("");
  const [percentage, setPercentage] = useState([50]);
  const [createNews, setCreateNews] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState("breaking");
  const [isUploading, setIsUploading] = useState(false);

  const selectedTemplateData = newsTemplates.find(
    (t) => t.id === selectedTemplate,
  );
  const selectedFactionData = factions.find((f) => f.id === selectedFaction);

  useEffect(() => {
    fetchRumors();
    fetchFactions();
  }, []);

  const fetchRumors = async () => {
    try {
      const { data, error } = await supabase
        .from("rumors")
        .select("*, factions:target_faction_id(name)")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setRumors(data || []);
    } catch (error) {
      toast.error("Gagal memuat rumor");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchFactions = async () => {
    try {
      const { data } = await supabase.from("factions").select("*");
      setFactions(data || []);
    } catch (error) {
      toast.error("Gagal memuat fraksi");
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `rumors/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("images")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("images").getPublicUrl(filePath);

      setPlayerPhoto(publicUrl);
      toast.success("Foto berhasil diupload");
    } catch (error) {
      toast.error("Gagal mengupload foto");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!playerName || !selectedFaction) {
      toast.error("Mohon lengkapi semua field");
      return;
    }

    try {
      // Create rumor
      const { data: rumorData, error: rumorError } = await supabase
        .from("rumors")
        .insert({
          player_name: playerName,
          player_photo: playerPhoto || null,
          target_faction_id: selectedFaction,
          percentage: percentage[0],
          status: "active",
        })
        .select()
        .single();

      if (rumorError) throw rumorError;

      let newsId = null;

      // Create news if enabled
      if (createNews && selectedTemplateData && selectedFactionData) {
        const newsTitle = selectedTemplateData.title(
          playerName,
          selectedFactionData.name,
        );
        const newsSummary = selectedTemplateData.summary(
          playerName,
          selectedFactionData.name,
          percentage[0],
        );
        const newsContent = selectedTemplateData.content(
          playerName,
          selectedFactionData.name,
          percentage[0],
        );

        const { data: newsData, error: newsError } = await supabase
          .from("news")
          .insert({
            title: newsTitle,
            summary: newsSummary,
            content: newsContent,
            image: playerPhoto || "/default-news.png",
            author: "IME Transfer Market",
            category: selectedTemplateData.category,
          })
          .select()
          .single();

        if (newsError) throw newsError;
        newsId = newsData.id;

        // Update rumor with news relation
        await supabase
          .from("rumors")
          .update({ related_news_id: newsId })
          .eq("id", rumorData.id);
      }

      toast.success("Rumor berhasil dibuat");

      // Send Discord notification (non-blocking)
      notifyNewRumor(
        playerName,
        selectedFactionData?.name || "Unknown Faction",
        percentage[0],
        playerPhoto || undefined,
        rumorData?.id,
      ).catch(() => {
        // Silently fail - don't block user
        console.log("Discord notification failed (non-critical)");
      });

      if (createNews && newsId) {
        toast.success("Berita otomatis berhasil dibuat");
      }

      resetForm();
      setIsDialogOpen(false);
      fetchRumors();
    } catch (error) {
      toast.error("Gagal membuat rumor");
    }
  };

  const handleDelete = async () => {
    if (!rumorToDelete) return;

    try {
      // Delete related news if exists
      if (rumorToDelete.related_news_id) {
        await supabase
          .from("news")
          .delete()
          .eq("id", rumorToDelete.related_news_id);
      }

      const { error } = await supabase
        .from("rumors")
        .delete()
        .eq("id", rumorToDelete.id);

      if (error) throw error;

      toast.success("Rumor berhasil dihapus");
      fetchRumors();
    } catch (error) {
      toast.error("Gagal menghapus rumor");
    } finally {
      setIsDeleteDialogOpen(false);
      setRumorToDelete(null);
    }
  };

  const resetForm = () => {
    setPlayerName("");
    setPlayerPhoto("");
    setSelectedFaction("");
    setPercentage([50]);
    setCreateNews(false);
    setSelectedTemplate("breaking");
  };

  const getNewsPreview = () => {
    if (!selectedTemplateData || !selectedFactionData) return null;

    return {
      title: selectedTemplateData.title(playerName, selectedFactionData.name),
      summary: selectedTemplateData.summary(
        playerName,
        selectedFactionData.name,
        percentage[0],
      ),
      content: selectedTemplateData.content(
        playerName,
        selectedFactionData.name,
        percentage[0],
      ),
      image: playerPhoto || "/default-news.png",
    };
  };

  return (
    <>
      <Card className="bg-slate-900 border-slate-700">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-orange-600 flex items-center justify-center">
                <ArrowRightLeft className="w-5 h-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-white">
                  Kelola Rumor Transfer
                </CardTitle>
                <p className="text-sm text-gray-400">
                  Buat dan kelola rumor transfer
                </p>
              </div>
            </div>
            <Button
              onClick={() => setIsDialogOpen(true)}
              className="bg-orange-600 hover:bg-orange-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Buat Rumor
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-gray-400">Loading...</div>
          ) : rumors.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              Belum ada rumor yang dibuat
            </div>
          ) : (
            <div className="space-y-4">
              {rumors.map((rumor) => (
                <div
                  key={rumor.id}
                  className="flex items-center gap-4 p-4 bg-slate-800 rounded-lg"
                >
                  <img
                    src={rumor.player_photo || "/default-avatar.png"}
                    alt={rumor.player_name}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <h4 className="font-medium text-white">
                      {rumor.player_name}
                    </h4>
                    <p className="text-sm text-gray-400">
                      Menuju {rumor.factions?.name} ({rumor.percentage}%)
                    </p>
                  </div>
                  <Badge
                    className={
                      rumor.status === "active"
                        ? "bg-blue-600"
                        : rumor.status === "confirmed"
                          ? "bg-green-600"
                          : "bg-red-600"
                    }
                  >
                    {rumor.status === "active"
                      ? "Aktif"
                      : rumor.status === "confirmed"
                        ? "Terkonfirmasi"
                        : "Dibatalkan"}
                  </Badge>
                  <div className="flex gap-2">
                    {rumor.related_news_id && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-gray-400 hover:text-white"
                        onClick={() =>
                          window.open(
                            `/news/${rumor.related_news_id}`,
                            "_blank",
                          )
                        }
                      >
                        <FileText className="w-4 h-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-400 hover:text-red-300"
                      onClick={() => {
                        setRumorToDelete(rumor);
                        setIsDeleteDialogOpen(true);
                      }}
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

      {/* Create Rumor Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl bg-slate-900 border-slate-700 text-white max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Buat Rumor Transfer Baru</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Player Photo */}
            <div className="space-y-2">
              <Label>Foto Player</Label>
              <div className="flex items-center gap-4">
                {playerPhoto && (
                  <img
                    src={playerPhoto}
                    alt="Preview"
                    className="w-20 h-20 rounded-lg object-cover"
                  />
                )}
                <div>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    disabled={isUploading}
                    className="bg-slate-800 border-slate-700 text-white file:bg-orange-600 file:text-white file:border-0"
                  />
                  {isUploading && (
                    <p className="text-sm text-gray-400 mt-1">Mengupload...</p>
                  )}
                </div>
                {playerPhoto && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setPlayerPhoto("")}
                    className="text-red-400"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>

            {/* Player Name */}
            <div className="space-y-2">
              <Label>Nama Player</Label>
              <Input
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Masukkan nama player"
                className="bg-slate-800 border-slate-700 text-white"
                required
              />
            </div>

            {/* Target Faction */}
            <div className="space-y-2">
              <Label>Fraksi Tujuan</Label>
              <Select
                value={selectedFaction}
                onValueChange={setSelectedFaction}
              >
                <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                  <SelectValue placeholder="Pilih fraksi" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  {factions.map((faction) => (
                    <SelectItem
                      key={faction.id}
                      value={faction.id}
                      className="text-white"
                    >
                      {faction.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Percentage */}
            <div className="space-y-2">
              <Label>Persentase Rumor: {percentage}%</Label>
              <Slider
                value={percentage}
                onValueChange={setPercentage}
                max={100}
                step={5}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-400">
                <span>0% (Tidak yakin)</span>
                <span>50% (Kemungkinan)</span>
                <span>100% (Hampir pasti)</span>
              </div>
            </div>

            {/* Auto Create News Toggle */}
            <div className="flex items-center gap-3 p-4 bg-slate-800 rounded-lg">
              <Switch
                checked={createNews}
                onCheckedChange={setCreateNews}
                id="create-news"
              />
              <div>
                <Label htmlFor="create-news" className="cursor-pointer">
                  Buat berita otomatis
                </Label>
                <p className="text-sm text-gray-400">
                  Opsi: Buat berita dari template tentang rumor ini
                </p>
              </div>
            </div>

            {/* News Template Selection */}
            {createNews && (
              <div className="space-y-4 p-4 bg-slate-800 rounded-lg">
                <Label>Pilih Template Berita</Label>
                <Select
                  value={selectedTemplate}
                  onValueChange={setSelectedTemplate}
                >
                  <SelectTrigger className="bg-slate-900 border-slate-700 text-white">
                    <SelectValue placeholder="Pilih template" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-slate-700">
                    {newsTemplates.map((template) => (
                      <SelectItem
                        key={template.id}
                        value={template.id}
                        className="text-white"
                      >
                        {template.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {selectedTemplateData && selectedFactionData && playerName && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsNewsPreviewOpen(true)}
                    className="w-full border-orange-600 text-orange-400 hover:bg-orange-600/20"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Tinjau Berita
                  </Button>
                )}
              </div>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  resetForm();
                  setIsDialogOpen(false);
                }}
                className="border-slate-600 text-gray-300"
              >
                Batal
              </Button>
              <Button
                type="submit"
                className="bg-orange-600 hover:bg-orange-700"
              >
                Buat Rumor
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* News Preview Dialog */}
      <Dialog open={isNewsPreviewOpen} onOpenChange={setIsNewsPreviewOpen}>
        <DialogContent className="max-w-2xl bg-slate-900 border-slate-700 text-white max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Preview Berita</DialogTitle>
          </DialogHeader>
          {getNewsPreview() && (
            <div className="space-y-4">
              <img
                src={getNewsPreview()?.image}
                alt="News"
                className="w-full h-48 object-cover rounded-lg"
              />
              <h3 className="text-xl font-bold">{getNewsPreview()?.title}</h3>
              <Badge className="bg-orange-600">Transfer</Badge>
              <p className="text-gray-300 italic">
                {getNewsPreview()?.summary}
              </p>
              <div className="text-gray-300 whitespace-pre-line">
                {getNewsPreview()?.content}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              onClick={() => setIsNewsPreviewOpen(false)}
              className="bg-orange-600 hover:bg-orange-700"
            >
              Tutup Preview
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent className="bg-slate-900 border-slate-700 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Rumor?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Rumor tentang {rumorToDelete?.player_name} akan dihapus secara
              permanen. Berita terkait juga akan dihapus.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-slate-800 border-slate-700 text-white hover:bg-slate-700">
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
