/**
 * Combined block: Trainer sprite + XP progress + Earned badges.
 * Matches the HTML design: sprite, XP bar, then badge cards.
 */
import React from "react";
import { View, Text, Image } from "react-native";
import { Sparkles, Lock } from "lucide-react-native";
import { XpProgressBar } from "../ui/XpProgressBar";
import { getXpToNextRank } from "../../lib/rankUtils";
import { TrainerSpriteDisplay } from "./TrainerSpriteDisplay";
import { BADGE_PREVIEW_IMAGE } from "../../constants/badges";
import type { Trainer, Badge, BadgeRarity } from "../../types";

const RARITY_STYLES: Record<BadgeRarity, { bg: string; color: string }> = {
  common: { bg: "rgba(91, 168, 219, 0.15)", color: "#5BA8DB" },
  rare: { bg: "rgba(37, 99, 235, 0.15)", color: "#2563EB" },
  epic: { bg: "rgba(142, 200, 240, 0.15)", color: "#8EC8F0" },
  legendary: { bg: "rgba(212, 168, 67, 0.15)", color: "#FDCA5A" },
};

function BadgeCard({
  badge,
  earned,
}: {
  badge?: Badge;
  earned: boolean;
}) {
  const rarity = badge?.rarity ?? "common";
  const styles = RARITY_STYLES[rarity];
  const isLegendary = rarity === "legendary";

  return (
    <View
      style={{
        flex: 1,
        minWidth: "22%",
        maxWidth: "25%",
        backgroundColor: isLegendary ? "rgba(212, 168, 67, 0.05)" : "#112652",
        borderWidth: 1,
        borderColor: isLegendary ? "rgba(253, 202, 90, 0.25)" : "rgba(17, 38, 82, 0.9)",
        borderRadius: 12,
        padding: 9,
        alignItems: "center",
        gap: 4,
        opacity: earned ? 1 : 0.35,
      }}
    >
      <View style={{ width: 28, height: 28, alignItems: "center", justifyContent: "center" }}>
        {earned && badge?.image ? (
          <Image
            source={{ uri: badge.image }}
            style={{ width: 28, height: 28 }}
            resizeMode="contain"
          />
        ) : (
          <Lock size={18} color="#445060" />
        )}
      </View>
      <Text
        style={{
          fontFamily: "Exo2_700Bold",
          fontSize: 7,
          color: earned ? "#F5F9FF" : "#445060",
          textAlign: "center",
          lineHeight: 10,
        }}
        numberOfLines={2}
      >
        {earned && badge ? badge.name : "???"}
      </Text>
      <View
        style={{
          backgroundColor: styles.bg,
          paddingHorizontal: 4,
          paddingVertical: 1,
          borderRadius: 99,
        }}
      >
        <Text
          style={{
            fontFamily: "Exo2_700Bold",
            fontSize: 6,
            letterSpacing: 0.3,
            textTransform: "uppercase",
            color: styles.color,
            opacity: earned ? 1 : 0.4,
          }}
        >
          {rarity === "legendary" ? "Legend" : rarity}
        </Text>
      </View>
    </View>
  );
}

export interface TrainerCardBlockProps {
  trainer: Trainer;
  badges?: Record<string, Badge>;
  isOwnProfile: boolean;
  onCreateSpritePress?: () => void;
}

export function TrainerCardBlock({
  trainer,
  badges,
  isOwnProfile,
  onCreateSpritePress,
}: TrainerCardBlockProps) {
  const { current, needed, nextRank } = getXpToNextRank(trainer.rank, trainer.totalXP);
  const xpMax = needed > 0 ? needed : 1;
  const xpLabel = nextRank ? `${needed - current} XP to ${nextRank}` : undefined;
  const badgesEarned = trainer.badgesEarned ?? [];
  const hasBadges = badgesEarned.length > 0;
  const hasSprite =
    !!trainer.trainerSpriteUrls &&
    typeof trainer.trainerSpriteUrls === "object" &&
    Object.keys(trainer.trainerSpriteUrls).length > 0;

  return (
    <View
      style={{
        backgroundColor: "#0D1F3C",
        borderWidth: 1,
        borderColor: "rgba(17, 38, 82, 0.9)",
        borderRadius: 20,
        overflow: "hidden",
        marginTop: 12,
        marginBottom: 16,
      }}
    >
      {/* Sprite section */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          padding: 14,
          borderBottomWidth: 1,
          borderBottomColor: "rgba(17, 38, 82, 0.8)",
          gap: 14,
        }}
      >
        <View style={{ width: 72, height: 72, alignItems: "center", justifyContent: "center" }}>
          <TrainerSpriteDisplay
            spriteUrls={trainer.trainerSpriteUrls}
            size={64}
            animate={!!trainer.trainerSpriteUrls && Object.keys(trainer.trainerSpriteUrls).length > 1}
            isOwnProfile={isOwnProfile}
            onCreatePress={onCreateSpritePress}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: "Exo2_700Bold",
              fontSize: 9,
              letterSpacing: 1.5,
              textTransform: "uppercase",
              color: "#8A9DB8",
              marginBottom: 4,
            }}
          >
            My Trainer Sprite
          </Text>
          <Text
            style={{
              fontFamily: "Exo2_900Black",
              fontSize: 13,
              color: "#F5F9FF",
              marginBottom: 4,
            }}
          >
            {hasSprite ? "Your unique trainer sprite." : "Your trainer, your style."}
          </Text>
          <Text
            style={{
              fontFamily: "DMSans_400Regular",
              fontSize: 11,
              color: "#8A9DB8",
              lineHeight: 16,
            }}
          >
            {hasSprite
              ? "Your custom sprite appears in battles and on your profile."
              : "Describe yourself and we'll generate your unique Picklemon trainer sprite."}
          </Text>
        </View>
      </View>

      {/* XP section */}
      <View
        style={{
          paddingHorizontal: 14,
          paddingVertical: 14,
          borderBottomWidth: 1,
          borderBottomColor: "rgba(17, 38, 82, 0.8)",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 8 }}>
          <View>
            <Text style={{ fontFamily: "Exo2_900Black", fontSize: 20, color: "#5BA8DB", lineHeight: 22 }}>
              {trainer.totalXP}{" "}
              <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 12, color: "#8A9DB8", marginLeft: 2 }}>
                XP total
              </Text>
            </Text>
            <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 11, color: "#8A9DB8", marginTop: 2 }}>
              {xpLabel ?? "Max rank"}
            </Text>
          </View>
          {nextRank && (
            <View style={{ alignItems: "flex-end" }}>
              <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 10, color: "#8A9DB8" }}>Next rank</Text>
              <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 12, color: "#F5F9FF" }}>{nextRank}</Text>
            </View>
          )}
        </View>
        <XpProgressBar currentXP={current} maxXP={xpMax} />
        {trainer.bio && (
          <Text
            style={{
              fontFamily: "DMSans_400Regular",
              fontSize: 13,
              color: "#8A9DB8",
              fontStyle: "italic",
              marginTop: 12,
            }}
            numberOfLines={2}
          >
            {trainer.bio}
          </Text>
        )}
      </View>

      {/* Badges section */}
      <View style={{ padding: 14 }}>
        <Text
          style={{
            fontFamily: "Exo2_700Bold",
            fontSize: 9,
            letterSpacing: 1.5,
            textTransform: "uppercase",
            color: "#8A9DB8",
            marginBottom: 10,
          }}
        >
          Earned Badges
        </Text>

        {hasBadges ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
            {badgesEarned.map((id) => (
              <BadgeCard key={id} badge={badges?.[id]} earned />
            ))}
          </View>
        ) : (
          <View
            style={{
              backgroundColor: "#060F1E",
              borderWidth: 1,
              borderColor: "rgba(17, 38, 82, 0.25)",
              borderRadius: 16,
              padding: 24,
              alignItems: "center",
            }}
          >
            <Image
              source={BADGE_PREVIEW_IMAGE}
              style={{ width: 80, height: 52, opacity: 0.85, marginBottom: 12 }}
              resizeMode="contain"
            />
            <Text
              style={{
                fontFamily: "Exo2_700Bold",
                fontSize: 14,
                color: "#8A9DB8",
                textAlign: "center",
              }}
            >
              No badges yet. Compete in tournaments to earn badges.
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
