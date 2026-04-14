import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Daftar Faction - IME Transfer Market",
  description: "Lihat daftar lengkap faction GTA 5 Roleplay IME Server. High Tables, Mafia, CS, Official, dan Unofficial factions.",
  openGraph: {
    title: "Daftar Faction - IME Transfer Market",
    description: "Lihat daftar lengkap faction GTA 5 Roleplay IME Server. High Tables, Mafia, CS, Official, dan Unofficial factions.",
    type: "website",
  },
};

export default function FactionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
