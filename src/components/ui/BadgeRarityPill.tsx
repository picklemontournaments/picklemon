import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import type { BadgeRarity } from "../../types";
import { RARITY_COLORS } from "../../constants/theme";

export interface BadgeRarityPillProps {
  rarity: BadgeRarity;
}

const rarityLabels: Record<BadgeRarity, string> = {
  common: "Common",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
};

export function BadgeRarityPill({ rarity }: BadgeRarityPillProps) {
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (rarity === "legendary") {
      opacity.value = withRepeat(
        withTiming(0.7, { duration: 1500 }),
        -1,
        true
      );
    }
  }, [rarity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  if (rarity === "legendary") {
    return (
      <Animated.View style={animatedStyle}>
        <LinearGradient
          colors={["#D4A843", "#FDCA5A", "#FBE8A8"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.legendaryPill}
        >
          <Text
            style={[styles.text, styles.legendaryText]}
          >
            {rarityLabels[rarity]}
          </Text>
        </LinearGradient>
      </Animated.View>
    );
  }

  const colors = RARITY_COLORS[rarity];
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: colors.bg, borderColor: colors.border ?? colors.bg },
      ]}
    >
      <Text style={[styles.text, { color: colors.text }]}>
        {rarityLabels[rarity]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  legendaryPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: "flex-start",
  },
  text: {
    fontFamily: "Exo2_700Bold",
    fontSize: 11,
    letterSpacing: 0.5,
  },
  legendaryText: {
    color: "#060F1E",
  },
});
