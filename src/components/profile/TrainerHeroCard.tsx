import React from "react";
import { View, Text, Pressable, Image } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Pencil } from "lucide-react-native";

import type { Trainer } from "../../types";

function formatJoinDate(ts: { seconds: number } | undefined): string {
  if (!ts) return "";
  const d = new Date(ts.seconds * 1000);
  return `Trainer since ${d.toLocaleDateString("en-US", { month: "long", year: "numeric" })}`;
}

function HeroCardDecor() {
  return (
    <>
      <View
        style={{
          position: "absolute",
          top: -40,
          right: -40,
          width: 180,
          height: 180,
          borderRadius: 90,
          borderWidth: 28,
          borderColor: "rgba(142, 200, 240, 0.06)",
        }}
      />
      <View
        style={{
          position: "absolute",
          top: -80,
          right: -80,
          width: 280,
          height: 280,
          borderRadius: 140,
          borderWidth: 28,
          borderColor: "rgba(142, 200, 240, 0.04)",
        }}
      />
      <View
        style={{
          position: "absolute",
          bottom: -60,
          left: -30,
          width: 200,
          height: 200,
          borderRadius: 100,
          borderWidth: 24,
          borderColor: "rgba(37, 99, 235, 0.06)",
        }}
      />
    </>
  );
}

export interface TrainerHeroCardProps {
  trainer: Trainer;
  isOwnProfile: boolean;
  onEditPress?: () => void;
}

export function TrainerHeroCard({ trainer, isOwnProfile, onEditPress }: TrainerHeroCardProps) {
  const wins = trainer.wins ?? 0;
  const losses = trainer.losses ?? 0;
  const matches = wins + losses;
  const winRate = matches > 0 ? Math.round((wins / matches) * 100) : 0;
  const tournamentsEntered = 0;

  // Use avatarUrl for circle only if it's NOT a trainer sprite URL (legacy: old flow saved sprite to avatarUrl)
  const spriteUrls = trainer.trainerSpriteUrls;
  const avatarUrlMatchesSprite =
    spriteUrls &&
    typeof spriteUrls === "object" &&
    trainer.avatarUrl &&
    Object.values(spriteUrls).includes(trainer.avatarUrl);
  // Also treat as sprite if avatarUrl looks like PixelLab (pixellab.ai) - legacy users may have sprite in avatarUrl without trainerSpriteUrls
  const avatarUrlLooksLikePixelLab =
    trainer.avatarUrl &&
    (trainer.avatarUrl.includes("pixellab") || trainer.avatarUrl.includes("pixellab.ai"));
  const pfpUrl =
    avatarUrlMatchesSprite || avatarUrlLooksLikePixelLab ? undefined : trainer.avatarUrl;

  return (
    <Animated.View
      entering={FadeInDown.duration(500).springify()}
      style={{
        overflow: "hidden",
        borderRadius: 20,
        backgroundColor: "#0B1A33",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 12,
        elevation: 8,
      }}
    >
      {/* Full hero gradient - HTML inspired */}
      <LinearGradient
        colors={["#0B1A33", "#112652", "#1E5A9E", "#2563EB"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ paddingTop: 14, paddingHorizontal: 20, paddingBottom: 20, position: "relative" }}
      >
        <HeroCardDecor />

        {/* Hero top: PFP left, name/location/rank center, trainer sprite right */}
        <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12, marginBottom: 14, zIndex: 1 }}>
          {/* Profile photo (left) */}
          <View style={{ position: "relative" }}>
            <View
              style={{
                width: 72,
                height: 72,
                borderRadius: 36,
                overflow: "hidden",
                borderWidth: 2.5,
                borderColor: "#5BA8DB",
                backgroundColor: "#112652",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {pfpUrl ? (
                <Image
                  source={{ uri: pfpUrl }}
                  style={{ width: 72, height: 72 }}
                  resizeMode="cover"
                />
              ) : (
                <Text
                  style={{
                    fontFamily: "Exo2_900Black",
                    fontSize: 24,
                    color: "#5BA8DB",
                  }}
                >
                  {(trainer.trainerName ?? "?").substring(0, 2).toUpperCase()}
                </Text>
              )}
            </View>
            <View
              style={{
                position: "absolute",
                inset: -4,
                borderRadius: 40,
                borderWidth: 1.5,
                borderColor: "rgba(142, 200, 240, 0.2)",
                pointerEvents: "none",
              }}
            />
          </View>

          {/* Name, location, rank (center) */}
          <View style={{ flex: 1, paddingTop: 2, minWidth: 0, justifyContent: "center" }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
              <Text
                style={{
                  fontFamily: "Exo2_900Black",
                  fontSize: 20,
                  color: "#F5F9FF",
                  lineHeight: 22,
                }}
                numberOfLines={1}
              >
                {trainer.trainerName}
              </Text>
              {isOwnProfile && onEditPress && (
                <Pressable
                  onPress={onEditPress}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 5,
                    backgroundColor: "#112652",
                    borderWidth: 1,
                    borderColor: "rgba(91, 168, 219, 0.2)",
                    borderRadius: 20,
                    paddingVertical: 6,
                    paddingHorizontal: 12,
                  }}
                >
                  <Pencil size={12} color="#5BA8DB" />
                  <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 11, color: "#5BA8DB" }}>
                    Edit Profile
                  </Text>
                </Pressable>
              )}
            </View>
            <Text
              style={{
                fontFamily: "DMSans_400Regular",
                fontSize: 12,
                color: "#8A9DB8",
                marginTop: 4,
                marginBottom: 6,
              }}
            >
              {trainer.location ? `📍 ${trainer.location} · ` : ""}
              {formatJoinDate(trainer.joinedAt)}
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 5,
                alignSelf: "flex-start",
                backgroundColor: "rgba(37, 99, 235, 0.18)",
                borderWidth: 1,
                borderColor: "rgba(37, 99, 235, 0.35)",
                borderRadius: 99,
                paddingVertical: 4,
                paddingHorizontal: 10,
              }}
            >
              <View
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: 2.5,
                  backgroundColor: "#5BA8DB",
                }}
              />
              <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 10, color: "#8EC8F0" }}>
                {trainer.rank}
              </Text>
            </View>
          </View>
        </View>

        {/* Hero stats row - HTML inspired */}
        <View
          style={{
            flexDirection: "row",
            borderTopWidth: 1,
            borderTopColor: "rgba(91, 168, 219, 0.1)",
            paddingTop: 14,
            marginTop: 2,
            zIndex: 1,
          }}
        >
          <View style={{ flex: 1, alignItems: "center", borderRightWidth: 1, borderRightColor: "rgba(91, 168, 219, 0.1)" }}>
            <Text style={{ fontFamily: "Exo2_900Black", fontSize: 20, color: "#5BA8DB", lineHeight: 20 }}>
              {matches}
            </Text>
            <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 10, color: "#8A9DB8", marginTop: 3 }}>
              Matches
            </Text>
          </View>
          <View style={{ flex: 1, alignItems: "center", borderRightWidth: 1, borderRightColor: "rgba(91, 168, 219, 0.1)" }}>
            <Text style={{ fontFamily: "Exo2_900Black", fontSize: 20, color: "#4ade80", lineHeight: 20 }}>
              {wins}
            </Text>
            <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 10, color: "#8A9DB8", marginTop: 3 }}>
              Wins
            </Text>
          </View>
          <View style={{ flex: 1, alignItems: "center", borderRightWidth: 1, borderRightColor: "rgba(91, 168, 219, 0.1)" }}>
            <Text style={{ fontFamily: "Exo2_900Black", fontSize: 20, color: "#F5F9FF", lineHeight: 20 }}>
              {winRate}%
            </Text>
            <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 10, color: "#8A9DB8", marginTop: 3 }}>
              Win Rate
            </Text>
          </View>
          <View style={{ flex: 1, alignItems: "center" }}>
            <Text style={{ fontFamily: "Exo2_900Black", fontSize: 20, color: "#FDCA5A", lineHeight: 20 }}>
              {trainer.badgesEarned?.length ?? 0}
            </Text>
            <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 10, color: "#8A9DB8", marginTop: 3 }}>
              Badges
            </Text>
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}
