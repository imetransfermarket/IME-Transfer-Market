import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Calendar, ArrowRight } from "lucide-react";
import { supabase } from "@/lib/supabase-server";

// ISR: Revalidate cache every 1 hour (3600 seconds)
export const revalidate = 3600;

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
  });
};

const NewsCard = ({ newsItem }: { newsItem: NewsItem }) => {
  return (
    <Link href={`/news/${newsItem.id}`}>
      <Card className="bg-slate-900 border-slate-700 hover:border-red-600 transition-all duration-300 hover:shadow-lg hover:shadow-red-600/20 cursor-pointer group">
        <CardHeader className="pb-3">
          <div className="relative h-48 bg-slate-800 rounded-lg overflow-hidden mb-4">
            <img
              src={newsItem.image || "/default-news.png"}
              alt={newsItem.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
            <div className="absolute top-3 left-3">
              <Badge className={getCategoryColor(newsItem.category)}>
                {getCategoryLabel(newsItem.category)}
              </Badge>
            </div>
            <div className="absolute bottom-3 left-3 right-3">
              <h3 className="text-white font-bold text-lg line-clamp-2 group-hover:text-orange-500 transition-colors">
                {newsItem.title}
              </h3>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          <p className="text-gray-300 text-sm mb-4 line-clamp-3">
            {newsItem.summary}
          </p>

          <div className="flex items-center justify-between text-xs text-gray-400">
            <div className="flex items-center space-x-3">
              <div className="flex items-center">
                <User className="w-3 h-3 mr-1" />
                {newsItem.author}
              </div>
              <div className="flex items-center">
                <Calendar className="w-3 h-3 mr-1" />
                {formatDate(newsItem.timestamp)}
              </div>
            </div>
            <ArrowRight className="w-4 h-4 group-hover:text-orange-500 transition-colors" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

export default async function NewsPage() {
  // Fetch data di Server Component
  const { data: news } = await supabase
    .from("news")
    .select("*")
    .order("timestamp", { ascending: false });

  const newsData = news || [];

  // Featured News (First item)
  const featuredNews = newsData[0];
  const otherNews = newsData.slice(1);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-4">
          Berita <span className="text-red-600">Terbaru</span>
        </h1>
        <p className="text-gray-300">
          Update terbaru seputar transfer, fraksi, dan event di IME Roleplay
        </p>
      </div>

      {/* Featured News */}
      {featuredNews && (
        <div className="mb-12">
          <NewsCard newsItem={featuredNews} />
        </div>
      )}

      {/* News Grid */}
      {otherNews.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-white mb-6">Berita Lainnya</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {otherNews.map((newsItem) => (
              <NewsCard key={newsItem.id} newsItem={newsItem} />
            ))}
          </div>
        </div>
      )}

      {newsData.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-400">Belum ada berita</p>
        </div>
      )}
    </div>
  );
}
