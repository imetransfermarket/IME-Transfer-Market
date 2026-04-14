import type { Metadata } from "next";
import { supabase } from "@/lib/supabase";

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { id } = await params;
  
  const { data: faction } = await supabase
    .from("factions")
    .select("*")
    .eq("id", id)
    .single();

  if (!faction) {
    return {
      title: "Faction Tidak Ditemukan",
    };
  }

  return {
    title: `${faction.name} - Faction Detail`,
    description: `Informasi lengkap tentang faction ${faction.name} di GTA 5 Roleplay IME Server. Lihat daftar anggota dan riwayat transfer.`,
    openGraph: {
      title: `${faction.name} - Faction Detail`,
      description: faction.description || `Informasi lengkap tentang faction ${faction.name} di GTA 5 Roleplay IME Server.`,
      images: [faction.logo || "/default-faction.png"],
      type: "profile",
    },
    twitter: {
      card: "summary_large_image",
      title: `${faction.name} - Faction Detail`,
      description: faction.description || `Informasi lengkap tentang faction ${faction.name}`,
      images: [faction.logo || "/default-faction.png"],
    },
    alternates: {
      canonical: `/factions/${id}`,
    },
  };
}

export default function FactionDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
