import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Riwayat Transfer - IME Transfer Market",
  description: "Pantau semua transfer player antar faction di GTA 5 Roleplay IME Server. Lihat transfer masuk, keluar, dan perpindahan terbaru.",
  openGraph: {
    title: "Riwayat Transfer - IME Transfer Market",
    description: "Pantau semua transfer player antar faction di GTA 5 Roleplay IME Server. Lihat transfer masuk, keluar, dan perpindahan terbaru.",
    type: "website",
  },
};

export default function TransfersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
