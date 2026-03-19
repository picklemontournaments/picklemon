/**
 * Trainer avatar images. Index 0-8 maps to avatarIndex stored in Firestore.
 */
export const TRAINER_AVATARS = [
  require("../assets/trainers/1.png"),
  require("../assets/trainers/2.png"),
  require("../assets/trainers/3.png"),
  require("../assets/trainers/4.png"),
  require("../assets/trainers/5.png"),
  require("../assets/trainers/6.png"),
  require("../assets/trainers/7.png"),
  require("../assets/trainers/8.png"),
  require("../assets/trainers/9.png"),
] as const;

export const TRAINER_AVATAR_COUNT = TRAINER_AVATARS.length;
