import { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { PicklemonLogo } from "./PicklemonLogo";

export function SplashScreen() {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withRepeat(
      withTiming(1, { duration: 1200 }),
      -1,
      true
    );
  }, []);

  const barStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  return (
    <View style={styles.container}>
      <View style={styles.logoWrap}>
        <PicklemonLogo color="#F5F9FF" width={200} height={40} />
      </View>
      <View style={styles.barTrack}>
        <Animated.View style={[styles.barFill, barStyle]} />
      </View>
      <Text
        style={[styles.tagline, { fontFamily: "DMSans_400Regular" }]}
      >
        Your trainer journey begins.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B1A33",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  logoWrap: {
    marginBottom: 24,
  },
  barTrack: {
    height: 6,
    width: "80%",
    backgroundColor: "rgba(17, 38, 82, 0.8)",
    borderRadius: 999,
    overflow: "hidden",
    marginBottom: 16,
  },
  barFill: {
    height: "100%",
    backgroundColor: "#2563EB",
    borderRadius: 999,
  },
  tagline: {
    fontSize: 14,
    color: "#5BA8DB",
    fontStyle: "italic",
  },
});
