/**
 * Picklemon design system theme constants.
 * Use for StyleSheet and Reanimated contexts where NativeWind className isn't available.
 */

export const COLORS = {
  midnight: "#060F1E",
  deep: "#0B1A33",
  ocean: "#112652",
  sora: "#1E5A9E",
  "ash-blue": "#2563EB",
  bright: "#2B7AC7",
  sky: "#5BA8DB",
  glow: "#8EC8F0",
  cloud: "#D5EAF8",
  ice: "#EFF4F8",
  "pm-white": "#F5F9FF",
  slate: "#445060",
  "slate-lt": "#8A9DB8",
  gold: "#D4A843",
  "gold-bright": "#FDCA5A",
  "gold-pale": "#FBE8A8",
} as const;

export const FONTS = {
  display: "Exo2_400Regular",
  displayBold: "Exo2_700Bold",
  displayBlack: "Exo2_900Black",
  body: "DMSans_400Regular",
  bodyMedium: "DMSans_500Medium",
} as const;

import type { TrainerRank } from "../types";

export type { TrainerRank };

export const RANK_COLORS: Record<
  TrainerRank,
  { text: string; bg: string; border?: string }
> = {
  PickléKid: {
    text: COLORS["slate-lt"],
    bg: `${COLORS.slate}40`,
    border: `${COLORS.slate}66`,
  },
  "Ace Trainer": {
    text: COLORS.sky,
    bg: `${COLORS.sky}33`,
    border: `${COLORS.sky}4D`,
  },
  "Gym Leader": {
    text: COLORS["ash-blue"],
    bg: `${COLORS["ash-blue"]}33`,
    border: `${COLORS["ash-blue"]}4D`,
  },
  "Mega Trainer": {
    text: COLORS.glow,
    bg: `${COLORS.bright}33`,
    border: `${COLORS.bright}4D`,
  },
  Champion: {
    text: COLORS["gold-bright"],
    bg: `${COLORS["gold-bright"]}33`,
    border: `${COLORS["gold-bright"]}4D`,
  },
  Legendary: {
    text: COLORS["gold-bright"],
    bg: `${COLORS["gold-pale"]}33`,
    border: `${COLORS.gold}66`,
  },
};

export type BadgeRarity = "common" | "rare" | "epic" | "legendary";

export const RARITY_COLORS: Record<
  BadgeRarity,
  { text: string; bg: string; border?: string }
> = {
  common: {
    text: COLORS.sky,
    bg: `${COLORS.sky}33`,
    border: `${COLORS.sky}4D`,
  },
  rare: {
    text: COLORS["ash-blue"],
    bg: `${COLORS["ash-blue"]}33`,
    border: `${COLORS["ash-blue"]}4D`,
  },
  epic: {
    text: COLORS.bright,
    bg: `${COLORS.bright}33`,
    border: `${COLORS.bright}4D`,
  },
  legendary: {
    text: COLORS["gold-bright"],
    bg: `${COLORS.gold}33`,
    border: `${COLORS["gold-bright"]}66`,
  },
};
