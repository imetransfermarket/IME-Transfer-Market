import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Newspaper, Calendar, ArrowRight } from "lucide-react";

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  category: string;
  timestamp: string;
}

interface NewsSectionProps {
  news: NewsItem[];
  loading?: boolean;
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

export function NewsSection({ news, loading }: NewsSectionProps) {
  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-3 text-xl">
          <Newspaper className="w-6 h-6 text-orange-500" />
          Berita Terbaru
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-24 bg-slate-700 rounded animate-pulse"
              />
            ))}
          </div>
        ) : news.length === 0 ? (
          <p className="text-gray-400 text-center py-8">
            Belum ada berita terbaru
          </p>
        ) : (
          <div className="space-y-4">
            {news.slice(0, 5).map((item) => (
              <Link key={item.id} href={`/news/${item.id}`}>
                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700/50 hover:border-orange-600/50 transition-all group">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h4 className="text-white font-semibold line-clamp-2 group-hover:text-orange-500 transition-colors">
                      {item.title}
                    </h4>
                    <Badge className={getCategoryColor(item.category)}>
                      {getCategoryLabel(item.category)}
                    </Badge>
                  </div>
                  <p className="text-gray-400 text-sm line-clamp-2 mb-3">
                    {item.summary}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Calendar className="w-3 h-3" />
                    {new Date(item.timestamp).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                    <ArrowRight className="w-3 h-3 ml-auto group-hover:text-orange-500 transition-colors" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
