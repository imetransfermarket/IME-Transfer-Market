"use client";

import { useState, useEffect } from "react";
import { notifyNewNews } from "@/lib/discord-webhook";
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
import { Newspaper, Plus, Edit, Trash2, Eye } from "lucide-react";

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  content: string;
  image: string;
  author: string;
  category: string;
  timestamp: string;
}

const newsCategories = [
  { value: "transfer", label: "Transfer", color: "bg-green-600" },
  { value: "faction", label: "Fraksi", color: "bg-blue-600" },
  { value: "general", label: "Umum", color: "bg-gray-600" },
  { value: "event", label: "Event", color: "bg-purple-600" },
];

export function NewsManagement() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    const { data, error } = await supabase
      .from("news")
      .select("*")
      .order("timestamp", { ascending: false });

    if (!error && data) {
      setNews(data);
    }
    setLoading(false);
  };

  const resetForm = () => {
    setTitle("");
    setSummary("");
    setContent("");
    setImage(null);
    setAuthor("");
    setCategory("");
    setIsEditMode(false);
    setEditingNews(null);
  };

  const handleOpenCreate = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: NewsItem) => {
    setIsEditMode(true);
    setEditingNews(item);
    setTitle(item.title);
    setSummary(item.summary);
    setContent(item.content);
    setImage(item.image);
    setAuthor(item.author);
    setCategory(item.category);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const validateForm = () => {
    if (!title.trim()) {
      toast.error("Judul berita wajib diisi!");
      return false;
    }
    if (!summary.trim()) {
      toast.error("Ringkasan berita wajib diisi!");
      return false;
    }
    if (!content.trim()) {
      toast.error("Konten berita wajib diisi!");
      return false;
    }
    if (!author.trim()) {
      toast.error("Nama penulis wajib diisi!");
      return false;
    }
    if (!category) {
      toast.error("Kategori berita wajib dipilih!");
      return false;
    }
    return true;
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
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
      if (isEditMode && editingNews) {
        const { error } = await supabase
          .from("news")
          .update({
            title,
            summary,
            content,
            image: image || "/default-news.png",
            author,
            category,
          })
          .eq("id", editingNews.id);

        if (error) {
          console.error("Error updating news:", error);
          toast.error("Gagal mengupdate berita: " + error.message);
          return;
        }
        toast.success("Berita berhasil diupdate!");
      } else {
        const { data: newsData, error } = await supabase
          .from("news")
          .insert({
            title,
            summary,
            content,
            image: image || "/default-news.png",
            author,
            category,
          })
          .select()
          .single();

        if (error) {
          console.error("Error creating news:", error);
          toast.error("Gagal membuat berita: " + error.message);
          return;
        }
        toast.success("Berita berhasil dibuat!");

        // Send Discord notification (non-blocking)
        notifyNewNews(
          title,
          category,
          summary,
          image || undefined,
          newsData?.id,
        ).catch(() => {
          // Silently fail - don't block user
          console.log("Discord notification failed (non-critical)");
        });
      }

      await new Promise((resolve) => setTimeout(resolve, 500));
      await fetchNews();
      handleCloseModal();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (newsId: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus berita ini?")) return;

    const { error } = await supabase.from("news").delete().eq("id", newsId);

    if (error) {
      console.error("Error deleting news:", error);
      toast.error("Gagal menghapus berita: " + error.message);
      return;
    }

    await fetchNews();
    toast.success("Berita berhasil dihapus!");
  };

  const getCategoryBadge = (cat: string) => {
    const categoryInfo = newsCategories.find((c) => c.value === cat);
    return categoryInfo?.color || "bg-gray-600";
  };

  const getCategoryLabel = (cat: string) => {
    const categoryInfo = newsCategories.find((c) => c.value === cat);
    return categoryInfo?.label || cat;
  };

  return (
    <Card className="bg-slate-900 border-slate-700">
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <CardTitle className="text-white text-xl flex items-center gap-2">
          <Newspaper className="w-5 h-5 text-purple-500" />
          Kelola Berita
        </CardTitle>
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button
              className="bg-purple-600 hover:bg-purple-700 text-white"
              onClick={handleOpenCreate}
            >
              <Plus className="w-4 h-4 mr-2" />
              Tambah Berita
            </Button>
          </DialogTrigger>
          <DialogContent
            className="bg-slate-900 border-slate-700 text-white max-w-2xl max-h-[90vh] overflow-y-auto"
            onPointerDownOutside={handleCloseModal}
          >
            <DialogHeader>
              <DialogTitle className="text-xl">
                {isEditMode ? "Edit Berita" : "Tambah Berita Baru"}
              </DialogTitle>
              <DialogDescription className="text-gray-400">
                {isEditMode
                  ? "Ubah detail berita yang sudah ada."
                  : "Isi form berikut untuk menambahkan berita baru."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="image">Gambar Berita</Label>
                <div className="flex items-center gap-4">
                  {image && (
                    <div className="w-20 h-20 rounded-lg overflow-hidden border-2 border-purple-600">
                      <img
                        src={image}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1">
                    <Input
                      id="image"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="bg-slate-800 border-slate-700 text-white file:bg-purple-600 file:text-white file:border-0"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">Judul Berita</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setTitle(e.target.value)
                  }
                  placeholder="Masukkan judul berita"
                  className="bg-slate-800 border-slate-700 text-white"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="summary">Ringkasan</Label>
                <Textarea
                  id="summary"
                  value={summary}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                    setSummary(e.target.value)
                  }
                  placeholder="Ringkasan singkat berita (tampil di card berita)"
                  className="bg-slate-800 border-slate-700 text-white min-h-20"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Konten Lengkap</Label>
                <Textarea
                  id="content"
                  value={content}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                    setContent(e.target.value)
                  }
                  placeholder="Konten lengkap berita"
                  className="bg-slate-800 border-slate-700 text-white min-h-32"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="author">Penulis</Label>
                  <Input
                    id="author"
                    value={author}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setAuthor(e.target.value)
                    }
                    placeholder="Nama penulis"
                    className="bg-slate-800 border-slate-700 text-white"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Kategori *</Label>
                  <Select value={category} onValueChange={setCategory} required>
                    <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                      <SelectValue placeholder="Pilih kategori" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-700">
                      {newsCategories.map((cat) => (
                        <SelectItem
                          key={cat.value}
                          value={cat.value}
                          className="text-white focus:bg-slate-700"
                        >
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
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
                  className="bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-50"
                >
                  {isSubmitting
                    ? "Menyimpan..."
                    : isEditMode
                      ? "Update"
                      : "Publikasikan"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8 text-gray-400">Loading...</div>
        ) : news.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            Belum ada berita. Klik "Tambah Berita" untuk menambahkan.
          </div>
        ) : (
          <div className="space-y-3">
            {news.slice(0, 5).map((item: NewsItem) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 bg-slate-800 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-700 shrink-0">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "/default-news.png";
                      }}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-white font-medium truncate">
                      {item.title}
                    </p>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-gray-400">{item.author}</span>
                      <span className="text-gray-600">•</span>
                      <span className="text-gray-400">
                        {new Date(item.timestamp).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    className={`${getCategoryBadge(item.category)} text-white`}
                  >
                    {getCategoryLabel(item.category)}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-blue-500 hover:text-blue-400"
                    onClick={() => handleOpenEdit(item)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-500 hover:text-red-400"
                    onClick={() => handleDelete(item.id)}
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
