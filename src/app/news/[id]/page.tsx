"use client";

import { useState, useEffect } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, Calendar, User } from "lucide-react";

interface NewsDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

const getCategoryColor = (category: string) => {
  switch (category) {
    case "transfer":
      return "bg-green-600 text-white";
    case "faction":
      return "bg-blue-600 text-white";
    case "event":
      return "bg-purple-600 text-white";
    case "general":
      return "bg-gray-600 text-white";
    default:
      return "bg-gray-600 text-white";
  }
};

const getCategoryLabel = (category: string) => {
  switch (category) {
    case "transfer":
      return "Transfer";
    case "faction":
      return "Fraksi";
    case "event":
      return "Event";
    case "general":
      return "Umum";
    default:
      return category;
  }
};

const formatDate = (timestamp: string) => {
  const date = new Date(timestamp);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function NewsDetailPage({ params }: NewsDetailPageProps) {
  const [newsItem, setNewsItem] = useState<any>(null);
  const [relatedNews, setRelatedNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUrl, setCurrentUrl] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      const { id } = await params;
      setCurrentUrl(window.location.href);

      // Fetch news item from Supabase
      const { data: newsData } = await supabase
        .from("news")
        .select("*")
        .eq("id", id)
        .single();

      if (!newsData) {
        notFound();
        return;
      }

      setNewsItem(newsData);

      // Related news (same category, excluding current)
      const { data: relatedData } = await supabase
        .from("news")
        .select("*")
        .eq("category", newsData.category)
        .neq("id", id)
        .order("timestamp", { ascending: false })
        .limit(3);

      setRelatedNews(relatedData || []);
      setLoading(false);
    };

    fetchData();
  }, [params]);

  if (loading || !newsItem) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <Link href="/news">
        <Button
          variant="ghost"
          className="mb-6 text-gray-300 hover:text-white hover:bg-slate-800"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Kembali ke Berita
        </Button>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Header */}
          <div className="mb-6">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <Badge className={getCategoryColor(newsItem.category)}>
                {getCategoryLabel(newsItem.category)}
              </Badge>
              <div className="text-sm text-gray-400">
                {formatDate(newsItem.timestamp)}
              </div>
            </div>

            <h1 className="text-3xl lg:text-4xl font-bold text-white mb-4">
              {newsItem.title}
            </h1>

            <div className="flex items-center text-sm text-gray-400">
              <User className="w-4 h-4 mr-2" />
              {newsItem.author}
            </div>
          </div>

          {/* Featured Image */}
          <div className="relative h-64 lg:h-96 bg-slate-800 rounded-lg overflow-hidden mb-8">
            <img
              src={newsItem.image || "/default-news.png"}
              alt={newsItem.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
          </div>

          {/* Content */}
          <div className="prose prose-invert max-w-none">
            <div className="text-gray-300 leading-relaxed space-y-4">
              {newsItem.content
                .split("\n\n")
                .map((paragraph: string, index: number) => (
                  <p key={index} className="text-base leading-relaxed">
                    {paragraph}
                  </p>
                ))}
            </div>
          </div>

          {/* Share Section */}
          <div className="mt-8 pt-8 border-t border-slate-700">
            <h3 className="text-white font-semibold mb-4">
              Bagikan berita ini
            </h3>
            <div className="flex space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  window.open(
                    `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`,
                    "_blank",
                  )
                }
                className="border-blue-500 text-blue-400 hover:bg-blue-500/20 hover:text-blue-300"
              >
                Facebook
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  window.open(
                    `https://twitter.com/intent/tweet?text=${encodeURIComponent(newsItem.title)}&url=${encodeURIComponent(currentUrl)}`,
                    "_blank",
                  )
                }
                className="border-sky-500 text-sky-400 hover:bg-sky-500/20 hover:text-sky-300"
              >
                Twitter
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  window.open(
                    `https://wa.me/?text=${encodeURIComponent(newsItem.title + " " + currentUrl)}`,
                    "_blank",
                  )
                }
                className="border-green-500 text-green-400 hover:bg-green-500/20 hover:text-green-300"
              >
                WhatsApp
              </Button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          {/* Related News */}
          {relatedNews && relatedNews.length > 0 && (
            <Card className="bg-slate-900 border-slate-700 mb-6">
              <CardHeader>
                <CardTitle className="text-white text-lg">
                  Berita Terkait
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {relatedNews?.map(
                  (related: {
                    id: string;
                    image: string;
                    title: string;
                    timestamp: string;
                  }) => (
                    <Link key={related.id} href={`/news/${related.id}`}>
                      <div className="group cursor-pointer">
                        <div className="h-64 bg-slate-800 rounded-lg overflow-hidden mb-6">
                          <img
                            src={related.image || "/default-news.png"}
                            alt={related.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <h4 className="text-white font-medium text-sm line-clamp-2 group-hover:text-orange-500 transition-colors">
                          {related.title}
                        </h4>
                        <div className="text-xs text-gray-400 mt-1">
                          {new Date(related.timestamp).toLocaleDateString(
                            "id-ID",
                          )}
                        </div>
                      </div>
                    </Link>
                  ),
                )}
              </CardContent>
            </Card>
          )}

          {/* Categories */}
          <Card className="bg-slate-900 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white text-lg">Kategori</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {["transfer", "faction", "event", "general"].map((category) => (
                  <Link key={category} href={`/news?category=${category}`}>
                    <div className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer">
                      <span className="text-gray-300 text-sm">
                        {getCategoryLabel(category)}
                      </span>
                      <Badge
                        variant="secondary"
                        className="bg-slate-800 text-gray-400"
                      >
                        {/* Count would need separate query */}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
