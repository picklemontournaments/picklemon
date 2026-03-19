/**
 * Trainer rank levels and XP thresholds.
 * Ranks: PickléKid → Ace Trainer → Gym Leader → Mega Trainer → Champion → Legendary
 */

import type { TrainerRank } from "../types";

export const TRAINER_RANKS: TrainerRank[] = [
  "PickléKid",
  "Ace Trainer",
  "Gym Leader",
  "Mega Trainer",
  "Champion",
  "Legendary",
];

export const RANK_XP_THRESHOLDS: Record<TrainerRank, number> = {
  PickléKid: 0,
  "Ace Trainer": 500,
  "Gym Leader": 2500,
  "Mega Trainer": 8000,
  Champion: 22000,
  Legendary: 60000,
};

export const RANK_DESCRIPTIONS: Record<TrainerRank, string> = {
  PickléKid: "Your journey just began",
  "Ace Trainer": "First tournaments, first fire",
  "Gym Leader": "You own your court",
  "Mega Trainer": "Evolved. Serious. Dangerous.",
  Champion: "The best in the region",
  Legendary: "Immortalized. One of few.",
};

export const RANK_ABBREVIATIONS: Record<TrainerRank, string> = {
  PickléKid: "PK",
  "Ace Trainer": "ACE",
  "Gym Leader": "GYM",
  "Mega Trainer": "MEG",
  Champion: "CHP",
  Legendary: "LEG",
};
