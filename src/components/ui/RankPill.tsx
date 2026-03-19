import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import type { TrainerRank } from "../../types";
import { RANK_COLORS } from "../../constants/theme";

export interface RankPillProps {
  rank: TrainerRank;
  className?: string;
}

// Backwards compat: map old rank names to new
const RANK_ALIAS: Record<string, keyof typeof RANK_COLORS> = {
  "Novice Trainer": "PickléKid",
  "Rising Star": "Ace Trainer",
  "Elite Trainer": "Gym Leader",
  Legend: "Legendary",
};

export function RankPill({ rank }: RankPillProps) {
  const resolvedRank = RANK_ALIAS[rank] ?? rank;
  if (resolvedRank === "Legendary") {
    return (
      <LinearGradient
        colors={["#FBE8A8", "#FDCA5A", "#D4A843"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.legendPill}
      >
        <Text style={[styles.text, styles.legendText]}>{resolvedRank}</Text>
      </LinearGradient>
    );
  }

  const colors = RANK_COLORS[resolvedRank] ?? RANK_COLORS["PickléKid"];
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: colors.bg, borderColor: colors.border ?? colors.bg },
      ]}
    >
      <Text style={[styles.text, { color: colors.text }]}>{resolvedRank}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  legendPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    alignSelf: "flex-start",
  },
  text: {
    fontFamily: "Exo2_700Bold",
    fontSize: 12,
    letterSpacing: 0.5,
  },
  legendText: {
    color: "#060F1E",
  },
});
