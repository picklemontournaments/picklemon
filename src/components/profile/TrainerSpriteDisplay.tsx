import React, { useState, useEffect, useMemo } from "react";
import { View, Image, Pressable, Text, Platform } from "react-native";
import { Sparkles } from "lucide-react-native";

const DIRECTION_ORDER: Record<string, number> = {
  south:        0,
  "south-east": 1, se: 1,
  east:         2,
  "north-east": 3, ne: 3,
  north:        4,
  "north-west": 5, nw: 5,
  west:         6,
  "south-west": 7, sw: 7,
};

export interface TrainerSpriteDisplayProps {
  spriteUrls?: Record<string, string> | null;
  size?: number;
  animate?: boolean;
  intervalMs?: number;
  onCreatePress?: () => void;
  isOwnProfile?: boolean;
}

export function TrainerSpriteDisplay({
  spriteUrls,
  size = 64,
  animate = false,
  intervalMs = 800,
  onCreatePress,
  isOwnProfile = false,
}: TrainerSpriteDisplayProps) {
  const [frameIndex, setFrameIndex] = useState(0);

  const frames = useMemo(() => {
    if (!spriteUrls) return [];
    const entries = Object.entries(spriteUrls).filter(([, url]) => !!url);
    entries.sort(
      ([a], [b]) => (DIRECTION_ORDER[a] ?? 99) - (DIRECTION_ORDER[b] ?? 99)
    );
    return entries;
  }, [spriteUrls]);

  const currentUrl = frames.length > 0
    ? frames[frameIndex % frames.length][1]
    : null;

  useEffect(() => {
    if (!animate || frames.length <= 1) return;
    const id = setInterval(() => {
      setFrameIndex((i) => i + 1);
    }, intervalMs);
    return () => clearInterval(id);
  }, [animate, frames.length, intervalMs]);

  if (frames.length === 0) {
    if (isOwnProfile && onCreatePress) {
      return (
        <Pressable
          onPress={onCreatePress}
          style={{
            width: size,
            height: size,
            backgroundColor: "rgba(91, 168, 219, 0.15)",
            borderWidth: 2,
            borderColor: "rgba(91, 168, 219, 0.4)",
            borderRadius: 8,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Sparkles size={24} color="#5BA8DB" />
          <Text
            style={{
              fontFamily: "DMSans_500Medium",
              fontSize: 10,
              color: "#5BA8DB",
              marginTop: 4,
            }}
            numberOfLines={1}
          >
            Create
          </Text>
        </Pressable>
      );
    }
    return (
      <View
        style={{
          width: size,
          height: size,
          backgroundColor: "rgba(17, 38, 82, 0.4)",
          borderWidth: 1,
          borderColor: "rgba(91, 168, 219, 0.2)",
          borderRadius: 8,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Sparkles size={20} color="#445060" />
      </View>
    );
  }

  return (
    <View style={{ width: size, height: size, overflow: "hidden" }}>
      <Image
        source={{ uri: currentUrl! }}
        style={{
          width: size,
          height: size,
          ...(Platform.OS === "web" ? ({ imageRendering: "pixelated" } as any) : {}),
        }}
        resizeMode="contain"
      />
    </View>
  );
}
