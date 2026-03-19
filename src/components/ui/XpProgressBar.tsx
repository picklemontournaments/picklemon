import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

export interface XpProgressBarProps {
  currentXP: number;
  maxXP: number;
  label?: string;
}

export function XpProgressBar({
  currentXP,
  maxXP,
  label,
}: XpProgressBarProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    const pct = maxXP > 0 ? Math.min(currentXP / maxXP, 1) : 0;
    progress.value = withSpring(pct, {
      damping: 15,
      stiffness: 100,
    });
  }, [currentXP, maxXP]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  return (
    <View>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, fillStyle]} />
      </View>
      {label && (
        <Text style={styles.label}>{label}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 6,
    backgroundColor: "rgba(17, 38, 82, 0.8)",
    borderRadius: 999,
    overflow: "hidden",
    marginBottom: 4,
  },
  fill: {
    height: "100%",
    backgroundColor: "#2563EB",
    borderRadius: 999,
  },
  label: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: "#8A9DB8",
  },
});
