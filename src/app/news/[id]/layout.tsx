import type { Metadata } from "next";
import { supabase } from "@/lib/supabase";

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { id } = await params;
  
  const { data: newsItem } = await supabase
    .from("news")
    .select("*")
    .eq("id", id)
    .single();

  if (!newsItem) {
    return {
      title: "Berita Tidak Ditemukan",
    };
  }

  return {
    title: `${newsItem.title} - IME Roleplay`,
    description: newsItem.summary,
    openGraph: {
      title: newsItem.title,
      description: newsItem.summary,
      images: [newsItem.image || "/default-news.png"],
      type: "article",
      publishedTime: newsItem.timestamp,
    },
    twitter: {
      card: "summary_large_image",
      title: newsItem.title,
      description: newsItem.summary,
      images: [newsItem.image || "/default-news.png"],
    },
  };
}

export default function NewsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
