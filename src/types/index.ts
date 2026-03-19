/**
 * Picklemon type definitions.
 * Firestore Timestamp is used for date fields.
 */

export type BadgeId = string;

export type TrainerRank =
  | "PickléKid"
  | "Ace Trainer"
  | "Gym Leader"
  | "Mega Trainer"
  | "Champion"
  | "Legendary";

export type BadgeRarity = "common" | "rare" | "epic" | "legendary";

export type TournamentType =
  | "gym-challenge"
  | "grand-tournament"
  | "seasonal";

export type TournamentStatus = "upcoming" | "active" | "completed";

// Firestore Timestamp type - use Firebase's Timestamp when querying
export interface Timestamp {
  seconds: number;
  nanoseconds: number;
}

export interface Trainer {
  id: string;
  uid: string;
  trainerName: string;
  avatarIndex: number;
  /** Custom avatar URL (e.g. from PixelLab). When set, used instead of avatarIndex. */
  avatarUrl?: string;
  /** Background color for avatar circle (hex). Default: #112652 */
  avatarBgColor?: string;
  /** Trainer sprite URLs by direction (north, south, east, west, ne, nw, se, sw). Used for profile sprite display. */
  trainerSpriteUrls?: Record<string, string>;
  rank: TrainerRank;
  xp: number;
  totalXP: number;
  wins: number;
  losses: number;
  badgesEarned: BadgeId[];
  joinedAt: Timestamp;
  location?: string;
  bio?: string;
  pushToken?: string;
  admin?: boolean;
}

/**
 * Badge - awarded from a tournament bracket.
 * Firestore: badges collection.
 * Trainer.badgesEarned stores BadgeId[] (document IDs).
 */
export interface Badge {
  id: BadgeId;
  name: string;
  description?: string;
  rarity: BadgeRarity;
  /** URL or path to badge image (e.g. /badges/first-serve.png) */
  image?: string;
  /** Tournament this badge was awarded from */
  tournamentId: string;
  /** Bracket within the tournament (optional if badge is tournament-wide) */
  bracketId?: string;
  /** Trainer UIDs who earned this badge */
  playersAwarded: string[];
  /** When the badge was awarded */
  awardedAt: Timestamp;
}

export type BracketDivision = "mens" | "womens" | "mixed";
export type BracketFormat = "singles" | "doubles" | "teams";
export type BracketLevel =
  | "beginner"
  | "intermediate"
  | "advanced"
  | "competitive"
  | "pro";
export type BracketFormatType =
  | "single-elimination"
  | "double-elimination"
  | "round-robin";

/** Prize item (e.g. Pokemon pack, graded card). Image upload placeholder for now. */
export interface PrizeItem {
  name: string;
  imageUrl?: string; // placeholder - storage not active yet
}

/** Prizes for a placement (1st or 2nd). Up to 4 items per placement. */
export interface BracketPrize {
  placement: 1 | 2;
  items: PrizeItem[];
}

export interface Bracket {
  id?: string;
  name: string;
  division: BracketDivision;
  format: BracketFormat;
  playerCount: number;
  level: BracketLevel;
  bracketFormat: BracketFormatType;
  cost: number; // in dollars
  /** Date this bracket runs */
  date?: Timestamp;
  /** Start time e.g. "09:00" (24h) */
  startTime?: string;
  /** Prizes for 1st and 2nd place. Up to 4 items per placement. */
  prizes?: BracketPrize[];
  /** Trainer IDs enrolled in this bracket (optional, from Firestore) */
  enrolledTrainers?: string[];
}

export interface Tournament {
  id: string;
  name: string;
  type: TournamentType;
  /** @deprecated Use startDate/endDate; status is derived via getTournamentStatus() */
  status?: TournamentStatus;
  /** Tournament start date */
  startDate: Timestamp;
  /** Tournament end date (status = completed when now > endDate) */
  endDate: Timestamp;
  /** @deprecated Use startDate */
  date?: Timestamp;
  location: string;
  maxTrainers?: number; // deprecated - capacity is per bracket now
  registeredTrainers: string[];
  prizeDescription?: string;
  featured?: boolean;
  /** Check-in time e.g. "07:30" (24h) */
  checkInTime?: string;
  /** Full address for map/directions */
  address?: string;
  /** City for map geocoding */
  city?: string;
  /** State (e.g. TX, California) for map geocoding */
  state?: string;
  /** URL to the tournament poster image in Firebase Storage */
  posterUrl?: string;
  /**
   * When false, featured tournament cards should use the blue gradient background
   * instead of poster art (even if `posterUrl` exists).
   */
  showPosterOnFeatured?: boolean;
}

export interface MatchResult {
  id: string;
  tournamentId: string;
  winnerId: string;
  loserId: string;
  score: string;
  playedAt: Timestamp;
}
