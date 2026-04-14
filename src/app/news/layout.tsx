import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Berita Terbaru - IME Transfer Market",
  description: "Baca berita terbaru seputar transfer, faction, dan event GTA 5 Roleplay IME Server Indonesia.",
  openGraph: {
    title: "Berita Terbaru - IME Transfer Market",
    description: "Baca berita terbaru seputar transfer, faction, dan event GTA 5 Roleplay IME Server Indonesia.",
    type: "website",
  },
};

export default function NewsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
