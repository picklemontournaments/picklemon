import type { TrainerRank } from "../types";
import { TRAINER_RANKS, RANK_XP_THRESHOLDS } from "../constants/trainerRanks";

const RANK_ALIAS: Record<string, TrainerRank> = {
  "Novice Trainer": "PickléKid",
  "Rising Star": "Ace Trainer",
  "Elite Trainer": "Gym Leader",
  Legend: "Legendary",
};

export function getXpToNextRank(
  rank: TrainerRank | string,
  totalXP: number
): { current: number; needed: number; nextRank: TrainerRank | null } {
  const resolvedRank = RANK_ALIAS[rank] ?? (rank as TrainerRank);
  const idx = TRAINER_RANKS.indexOf(resolvedRank);
  if (idx === -1 || idx === TRAINER_RANKS.length - 1) {
    return { current: totalXP, needed: 0, nextRank: null };
  }
  const currentThreshold = RANK_XP_THRESHOLDS[resolvedRank];
  const nextRank = TRAINER_RANKS[idx + 1];
  const nextThreshold = RANK_XP_THRESHOLDS[nextRank];
  const needed = nextThreshold - currentThreshold;
  const current = totalXP - currentThreshold;
  return {
    current: Math.min(Math.max(current, 0), needed),
    needed,
    nextRank,
  };
}
