"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Shield,
  ArrowLeftRight,
  Newspaper,
  Trophy,
  Menu,
  X,
} from "lucide-react";
import { useState, useEffect } from "react";

export function Header() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isActive = (path: string) => pathname === path;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      // Close mobile menu saat scroll dengan smooth transition
      if (isMobileMenuOpen && window.scrollY > 10) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isMobileMenuOpen]);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-slate-900/70 backdrop-blur-md border-b border-red-600/50"
          : "bg-slate-900 border-b border-red-600"
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-24">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3">
            <div className="w-20 h-20 flex items-center justify-center">
              <img
                src="/1000066960-removebg-preview.png"
                alt="IME Roleplay Transfer Market"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="text-white">
              <div className="text-2xl font-bold flex items-baseline">
                IME<span className="text-red-600"> Roleplay</span>
              </div>
              <div className="text-base text-orange-500 font-semibold">
                TRANSFER MARKET
              </div>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            <Link href="/factions">
              <Button
                variant={isActive("/factions") ? "default" : "ghost"}
                className={`flex items-center gap-2 ${
                  isActive("/factions")
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "text-gray-300 hover:text-white hover:bg-slate-800"
                }`}
              >
                <Shield className="w-4 h-4" />
                Fraksi/Gang
              </Button>
            </Link>
            <Link href="/transfers">
              <Button
                variant={isActive("/transfers") ? "default" : "ghost"}
                className={`flex items-center gap-2 ${
                  isActive("/transfers")
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "text-gray-300 hover:text-white hover:bg-slate-800"
                }`}
              >
                <ArrowLeftRight className="w-4 h-4" />
                Transfer
              </Button>
            </Link>
            <Link href="/news">
              <Button
                variant={isActive("/news") ? "default" : "ghost"}
                className={`flex items-center gap-2 ${
                  isActive("/news")
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "text-gray-300 hover:text-white hover:bg-slate-800"
                }`}
              >
                <Newspaper className="w-4 h-4" />
                Berita
              </Button>
            </Link>
            <Link href="/leaderboard">
              <Button
                variant={isActive("/leaderboard") ? "default" : "ghost"}
                className={`flex items-center gap-2 ${
                  isActive("/leaderboard")
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "text-gray-300 hover:text-white hover:bg-slate-800"
                }`}
              >
                <Trophy className="w-4 h-4" />
                Leaderboard
              </Button>
            </Link>
          </nav>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="sm"
              className="text-white"
              onClick={toggleMobileMenu}
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d={
                    isMobileMenuOpen
                      ? "M6 18L18 6M6 6l12 12"
                      : "M4 6h16M4 12h16M4 18h16"
                  }
                />
              </svg>
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
            isMobileMenuOpen
              ? "max-h-48 opacity-100 mt-2"
              : "max-h-0 opacity-0 mt-0"
          }`}
        >
          <div className="pb-3 border-t border-slate-700 pt-3">
            <nav className="flex flex-col space-y-1">
              <Link href="/factions" onClick={closeMobileMenu}>
                <Button
                  variant={isActive("/factions") ? "default" : "ghost"}
                  className={`w-full justify-start flex items-center gap-2 ${
                    isActive("/factions")
                      ? "bg-red-600 text-white hover:bg-red-700"
                      : "text-gray-300 hover:text-white hover:bg-slate-800"
                  }`}
                >
                  <Shield className="w-4 h-4" />
                  Fraksi/Gang
                </Button>
              </Link>
              <Link href="/transfers" onClick={closeMobileMenu}>
                <Button
                  variant={isActive("/transfers") ? "default" : "ghost"}
                  className={`w-full justify-start flex items-center gap-2 ${
                    isActive("/transfers")
                      ? "bg-red-600 text-white hover:bg-red-700"
                      : "text-gray-300 hover:text-white hover:bg-slate-800"
                  }`}
                >
                  <ArrowLeftRight className="w-4 h-4" />
                  Transfer
                </Button>
              </Link>
              <Link href="/news" onClick={closeMobileMenu}>
                <Button
                  variant={isActive("/news") ? "default" : "ghost"}
                  className={`w-full justify-start flex items-center gap-2 ${
                    isActive("/news")
                      ? "bg-red-600 text-white hover:bg-red-700"
                      : "text-gray-300 hover:text-white hover:bg-slate-800"
                  }`}
                >
                  <Newspaper className="w-4 h-4" />
                  Berita
                </Button>
              </Link>
              <Link href="/leaderboard" onClick={closeMobileMenu}>
                <Button
                  variant={isActive("/leaderboard") ? "default" : "ghost"}
                  className={`w-full justify-start flex items-center gap-2 ${
                    isActive("/leaderboard")
                      ? "bg-red-600 text-white hover:bg-red-700"
                      : "text-gray-300 hover:text-white hover:bg-slate-800"
                  }`}
                >
                  <Trophy className="w-4 h-4" />
                  Leaderboard
                </Button>
              </Link>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
