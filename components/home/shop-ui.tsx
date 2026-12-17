import { Droplet, Flower2, Gift, Leaf, Smile, Sparkles, Star } from "lucide-react";
import type { ShopTagIcon } from "@/lib/site";

export const TAG_ICONS: Record<ShopTagIcon, typeof Leaf> = {
  flower: Flower2,
  smile: Smile,
  leaf: Leaf,
  sparkles: Sparkles,
  gift: Gift,
  drop: Droplet,
};

export const formatINR = (rupees: number) => `₹${rupees.toLocaleString("en-IN")}`;

export function initials(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .replace(/[^A-Za-z]/g, "")
    .slice(0, 2)
    .toUpperCase();
}

export function Stars({ value, size = "h-4 w-4" }: { value: number; size?: string }) {
  return (
    <span className="flex items-center gap-0.5" role="img" aria-label={`Rated ${value.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${size} ${n <= Math.round(value) ? "fill-clay text-clay" : "fill-transparent text-clay/35"}`}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}
