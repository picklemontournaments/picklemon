/**
 * XP awarded per placement by bracket division level.
 * Used for the "XP you can earn per event" reference block.
 */

import type { BracketLevel } from "../types";

export type Placement =
  | "1st"
  | "2nd"
  | "3rd"
  | "4th"
  | "5th"
  | "6th"
  | "round-of-16"
  | "participant";

export const PLACEMENT_LABELS: Record<Placement, string> = {
  "1st": "1st",
  "2nd": "2nd",
  "3rd": "3rd",
  "4th": "4th",
  "5th": "5th",
  "6th": "6th",
  "round-of-16": "Round of 16",
  participant: "Participant",
};

export const XP_PER_PLACEMENT: Record<BracketLevel, Record<Placement, number>> = {
  beginner: {
    "1st": 100,
    "2nd": 60,
    "3rd": 40,
    "4th": 25,
    "5th": 15,
    "6th": 10,
    "round-of-16": 5,
    participant: 2,
  },
  intermediate: {
    "1st": 150,
    "2nd": 90,
    "3rd": 60,
    "4th": 40,
    "5th": 25,
    "6th": 15,
    "round-of-16": 8,
    participant: 4,
  },
  advanced: {
    "1st": 250,
    "2nd": 150,
    "3rd": 100,
    "4th": 65,
    "5th": 40,
    "6th": 25,
    "round-of-16": 13,
    participant: 6,
  },
  competitive: {
    "1st": 400,
    "2nd": 240,
    "3rd": 160,
    "4th": 100,
    "5th": 60,
    "6th": 40,
    "round-of-16": 20,
    participant: 8,
  },
  pro: {
    "1st": 600,
    "2nd": 360,
    "3rd": 240,
    "4th": 150,
    "5th": 90,
    "6th": 60,
    "round-of-16": 30,
    participant: 12,
  },
};

export const DIVISION_LABELS: Record<BracketLevel, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  competitive: "Competitive",
  pro: "Pro",
};

export const DIVISION_COLORS: Record<BracketLevel, string> = {
  beginner: "#8A9DB8",
  intermediate: "#5BA8DB",
  advanced: "#2B7AC7",
  competitive: "#2563EB",
  pro: "#FDCA5A",
};
