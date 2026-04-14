import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Users, ArrowRightLeft, Newspaper } from "lucide-react";

export function HeroSection() {
  return (
    <div className="relative">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat blur-sm"
        style={{
          backgroundImage: "url('/WhatsApp Image 2026-04-08 at 10.21.26.jpeg')",
          filter: "blur(4px)",
        }}
      />
      <div className="absolute inset-0 bg-black/80" />

      {/* Content */}
      <div className="container mx-auto px-4 py-16 relative z-10">
        <div className="text-center">
          {/* Logo */}
          <div className="mb-8">
            <div className="inline-flex items-center justify-center w-64 h-64 mb-6">
              <img
                src="/1000066960-removebg-preview.png"
                alt="IME Roleplay Transfer Market"
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-6xl lg:text-7xl font-bold text-white mb-4">
            IME<span className="text-red-600"> Roleplay</span>
          </h1>
          <h2 className="text-4xl lg:text-5xl font-bold text-orange-500 mb-6">
            Transfer Market
          </h2>
          <p className="text-gray-300 text-xl max-w-3xl mx-auto mb-12 leading-relaxed">
            Pantau aktivitas transfer pemain, informasi fraksi, dan berita
            terkini di IME Roleplay GTA 5 Server
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-16">
            <Link href="/factions">
              <Button className="bg-red-600 hover:bg-red-700 text-white px-10 py-4 text-lg">
                <Users className="w-6 h-6 mr-3" />
                Lihat Fraksi
              </Button>
            </Link>
            <Link href="/transfers">
              <Button
                variant="outline"
                className="border-red-600 text-red-500 hover:bg-red-600 hover:text-white px-10 py-4 text-lg"
              >
                <ArrowRightLeft className="w-6 h-6 mr-3" />
                Transfer Market
              </Button>
            </Link>
            <Link href="/news">
              <Button
                variant="outline"
                className="border-orange-600 text-orange-500 hover:bg-orange-600 hover:text-white px-10 py-4 text-lg"
              >
                <Newspaper className="w-6 h-6 mr-3" />
                Berita
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
