import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Platform,
  useWindowDimensions,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { Trophy, TrendingDown, Flame, Award, ShieldOff } from "lucide-react-native";
import { SectionHeader } from "../SectionHeader";
import { TrainerHeroCard } from "./TrainerHeroCard";
import { TrainerCardBlock } from "./TrainerCardBlock";
import { AdminTournamentList } from "./AdminTournamentList";
import { Button } from "../ui/Button";
import { useBadges } from "../../hooks/useBadges";
import type { Trainer } from "../../types";

function CountUpText({ end, style }: { end: number; style?: object }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    setVal(0);
    const step = Math.max(1, Math.ceil(end / 25));
    const id = setInterval(() => {
      setVal((v) => Math.min(v + step, end));
    }, 40);
    return () => clearInterval(id);
  }, [end]);
  return <Text style={style}>{val}</Text>;
}

export interface TrainerProfileViewProps {
  trainer: Trainer;
  isOwnProfile: boolean;
  onEditPress?: () => void;
  /** Opens Create Trainer Sprite modal (own profile) */
  onCreateSpritePress?: () => void;
  onRefresh?: () => Promise<void>;
  refreshing?: boolean;
  /** Top padding for scroll content (e.g. safe area). Applied to content so it scrolls with the page. */
  contentTopPadding?: number;
  /** Rendered at the bottom of the scroll content (e.g. Sign out button) */
  footer?: React.ReactNode;
}

export function TrainerProfileView({
  trainer,
  isOwnProfile,
  onEditPress,
  onCreateSpritePress,
  onRefresh,
  refreshing = false,
  contentTopPadding = 0,
  footer,
}: TrainerProfileViewProps) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 768;

  const wins = trainer.wins ?? 0;
  const losses = trainer.losses ?? 0;
  const winStreak = 0;
  const tournamentsWon = 0;

  const matches: { id: string; day: number; month: string; opponentName: string; score: string; isWin: boolean }[] = [];
  const hasMatches = matches.length > 0;
  const { badges } = useBadges(trainer.badgesEarned ?? []);

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingTop: contentTopPadding,
        paddingBottom: 96,
      }}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#5BA8DB"
          />
        ) : undefined
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={{ marginBottom: 4 }}>
        <TrainerHeroCard
          trainer={trainer}
          isOwnProfile={isOwnProfile}
          onEditPress={onEditPress}
        />
      </View>

      <TrainerCardBlock
        trainer={trainer}
        badges={badges}
        isOwnProfile={isOwnProfile}
        onCreateSpritePress={onCreateSpritePress}
      />

      {isOwnProfile && trainer.admin && (
        <View style={{ marginTop: 24 }}>
          <Button
            variant="gold"
            fullWidth
            onPress={() => router.push("/(app)/create-tournament")}
          >
            Create Tournament
          </Button>
          <AdminTournamentList adminUid={trainer.uid} style={{ marginTop: 20 }} />
        </View>
      )}

      <SectionHeader title="CAREER STATS" style={{ marginTop: 24 }} />
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <View
          style={{
            width: isWide ? "23%" : "47%",
            backgroundColor: "#060F1E",
            borderWidth: 1,
            borderColor: "rgba(17, 38, 82, 0.25)",
            borderRadius: 20,
            padding: 16,
          }}
        >
          <Trophy size={20} color="#2B7AC7" style={{ marginBottom: 8 }} />
          <CountUpText
            end={wins}
            style={{ fontFamily: "Exo2_900Black", fontSize: 24, color: "#F5F9FF" }}
          />
          <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 11, color: "#8A9DB8", marginTop: 4 }}>
            Total Wins
          </Text>
        </View>
        <View
          style={{
            width: isWide ? "23%" : "47%",
            backgroundColor: "#060F1E",
            borderWidth: 1,
            borderColor: "rgba(17, 38, 82, 0.25)",
            borderRadius: 20,
            padding: 16,
          }}
        >
          <TrendingDown size={20} color="#8A9DB8" style={{ marginBottom: 8 }} />
          <CountUpText
            end={losses}
            style={{ fontFamily: "Exo2_900Black", fontSize: 24, color: "#8A9DB8" }}
          />
          <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 11, color: "#8A9DB8", marginTop: 4 }}>
            Total Losses
          </Text>
        </View>
        <View
          style={{
            width: isWide ? "23%" : "47%",
            backgroundColor: "#060F1E",
            borderWidth: 1,
            borderColor: "rgba(17, 38, 82, 0.25)",
            borderRadius: 20,
            padding: 16,
          }}
        >
          <Flame size={20} color="#FDCA5A" style={{ marginBottom: 8 }} />
          <CountUpText
            end={winStreak}
            style={{ fontFamily: "Exo2_900Black", fontSize: 24, color: "#FDCA5A" }}
          />
          <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 11, color: "#8A9DB8", marginTop: 4 }}>
            Best Win Streak
          </Text>
        </View>
        <View
          style={{
            width: isWide ? "23%" : "47%",
            backgroundColor: "#060F1E",
            borderWidth: 1,
            borderColor: "rgba(17, 38, 82, 0.25)",
            borderRadius: 20,
            padding: 16,
          }}
        >
          <Award size={20} color="#D4A843" style={{ marginBottom: 8 }} />
          <CountUpText
            end={tournamentsWon}
            style={{ fontFamily: "Exo2_900Black", fontSize: 24, color: "#D4A843" }}
          />
          <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 11, color: "#8A9DB8", marginTop: 4 }}>
            Tournaments Won
          </Text>
        </View>
      </View>

      <SectionHeader title="RECENT MATCHES" style={{ marginTop: 24 }} />
      {hasMatches ? (
        <View style={{ gap: 8 }}>
          {matches.map((m) => (
            <Pressable
              key={m.id}
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "#060F1E",
                borderRadius: 12,
                padding: 16,
                marginBottom: 8,
              }}
            >
              <View
                style={{
                  backgroundColor: "#112652",
                  borderRadius: 8,
                  padding: 8,
                  marginRight: 12,
                }}
              >
                <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 16, color: "#F5F9FF" }}>
                  {m.day}
                </Text>
                <Text
                  style={{
                    fontFamily: "Exo2_400Regular",
                    fontSize: 10,
                    color: "#8A9DB8",
                    textTransform: "uppercase",
                  }}
                >
                  {m.month}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontFamily: "Exo2_600SemiBold",
                    fontSize: 14,
                    color: "#F5F9FF",
                  }}
                >
                  vs. {m.opponentName}
                </Text>
                <Text
                  style={{
                    fontFamily: "DMSans_400Regular",
                    fontSize: 12,
                    color: "#8A9DB8",
                  }}
                >
                  {m.score}
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: m.isWin ? "rgba(34, 197, 94, 0.4)" : "rgba(239, 68, 68, 0.3)",
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 999,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Exo2_700Bold",
                    fontSize: 11,
                    color: m.isWin ? "#4ade80" : "#f87171",
                  }}
                >
                  {m.isWin ? "WIN" : "LOSS"}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      ) : (
        <View style={{ alignItems: "center", paddingVertical: 32 }}>
          <ShieldOff size={48} color="#8A9DB8" style={{ marginBottom: 16 }} />
          <Text
            style={{
              fontFamily: "Exo2_700Bold",
              fontSize: 16,
              color: "#F5F9FF",
              marginBottom: 8,
            }}
          >
            No matches yet.
          </Text>
          <Text
            style={{
              fontFamily: "DMSans_400Regular",
              fontSize: 14,
              color: "#8A9DB8",
              textAlign: "center",
              marginBottom: 16,
            }}
          >
            Enter a Gym Challenge to begin your record.
          </Text>
          <Button variant="primary" onPress={() => router.push("/(app)/tournaments")}>
            Browse Tournaments
          </Button>
        </View>
      )}

      {footer}
    </ScrollView>
  );
}
