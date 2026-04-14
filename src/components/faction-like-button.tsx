"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";

interface FactionLikeButtonProps {
  factionId: string;
  initialLikeCount: number;
}

export function FactionLikeButton({ factionId, initialLikeCount }: FactionLikeButtonProps) {
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    // Check if already liked from localStorage
    const likedFactions = JSON.parse(localStorage.getItem("likedFactions") || "[]");
    setIsLiked(likedFactions.includes(factionId));
  }, [factionId]);

  const handleLike = async () => {
    const likedFactions = JSON.parse(localStorage.getItem("likedFactions") || "[]");

    if (isLiked) {
      // Unlike (delete from localStorage only, not DB for simplicity)
      const updated = likedFactions.filter((id: string) => id !== factionId);
      localStorage.setItem("likedFactions", JSON.stringify(updated));
      setIsLiked(false);
      setLikeCount((prev) => prev - 1);
    } else {
      // Like
      const { error } = await supabase
        .from("faction_likes")
        .insert({ faction_id: factionId });

      if (!error) {
        likedFactions.push(factionId);
        localStorage.setItem("likedFactions", JSON.stringify(likedFactions));
        setIsLiked(true);
        setLikeCount((prev) => prev + 1);
      }
    }
  };

  return (
    <Button
      onClick={handleLike}
      variant={isLiked ? "default" : "outline"}
      className={`flex items-center gap-2 ${
        isLiked
          ? "bg-red-600 hover:bg-red-700 text-white"
          : "border-red-600 text-red-600 hover:bg-red-600/10"
      }`}
    >
      <Heart className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`} />
      <span>{likeCount} Suka</span>
    </Button>
  );
}
