import React from "react";
import { View, Text } from "react-native";
import { getXpToNextRank } from "../../lib/rankUtils";
import { TRAINER_RANKS, RANK_XP_THRESHOLDS, RANK_ABBREVIATIONS } from "../../constants/trainerRanks";
import type { TrainerRank } from "../../types";

const RANK_ALIAS: Record<string, TrainerRank> = {
  "Novice Trainer": "PickléKid",
  "Rising Star": "Ace Trainer",
  "Elite Trainer": "Gym Leader",
  Legend: "Legendary",
};

interface RankJourneyCardProps {
  rank: TrainerRank | string;
  totalXP: number;
}

export function RankJourneyCard({ rank, totalXP }: RankJourneyCardProps) {
  const resolvedRank = RANK_ALIAS[rank] ?? (rank as TrainerRank);
  const { current, needed, nextRank } = getXpToNextRank(resolvedRank, totalXP);
  const xpMax = needed > 0 ? needed : 1;
  const xpToGo = needed - current;
  const nextThreshold = nextRank ? RANK_XP_THRESHOLDS[nextRank] : totalXP;

  const currentIdx = TRAINER_RANKS.indexOf(resolvedRank);
  const isLegendary = resolvedRank === "Legendary";

  return (
    <View
      style={{
        backgroundColor: "#060F1E",
        borderWidth: 1,
        borderColor: "rgba(17, 38, 82, 0.9)",
        borderRadius: 20,
        padding: 18,
      }}
    >
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
        <View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              backgroundColor: "rgba(37, 99, 235, 0.18)",
              borderWidth: 1,
              borderColor: "rgba(37, 99, 235, 0.35)",
              borderRadius: 99,
              paddingHorizontal: 12,
              paddingVertical: 4,
              alignSelf: "flex-start",
              marginBottom: 5,
            }}
          >
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: "#5BA8DB" }} />
            <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 11, color: "#8EC8F0" }}>{resolvedRank}</Text>
          </View>
          <Text style={{ fontFamily: "Exo2_900Black", fontSize: 26, color: "#F5F9FF", lineHeight: 28 }}>
            {totalXP.toLocaleString()}{" "}
            <Text style={{ fontSize: 14, color: "#8A9DB8", fontFamily: "DMSans_400Regular" }}>XP</Text>
          </Text>
          <Text style={{ fontSize: 11, color: "#8A9DB8", marginTop: 2 }}>Total XP earned</Text>
        </View>
        {nextRank && (
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ fontSize: 11, color: "#8A9DB8", marginBottom: 4 }}>Next rank</Text>
            <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 13, color: "#5BA8DB" }}>{nextRank}</Text>
            <Text style={{ fontSize: 11, color: "#8A9DB8", marginTop: 2 }}>at {nextThreshold.toLocaleString()} XP</Text>
          </View>
        )}
      </View>

      {!isLegendary && needed > 0 && (
        <>
          <View style={{ height: 8, backgroundColor: "#112652", borderRadius: 99, overflow: "hidden", marginBottom: 8 }}>
            <View
              style={{
                height: "100%",
                width: `${(current / needed) * 100}%`,
                backgroundColor: "#2563EB",
                borderRadius: 99,
              }}
            />
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}>
            <Text style={{ fontSize: 11, color: "#5BA8DB" }}>{current.toLocaleString()} XP</Text>
            <Text style={{ fontSize: 11, color: "#8A9DB8" }}>{xpToGo.toLocaleString()} XP to go</Text>
            <Text style={{ fontSize: 11, color: "#5BA8DB" }}>{nextThreshold.toLocaleString()} XP</Text>
          </View>
        </>
      )}

      {/* Rank ladder */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginTop: 18,
          paddingTop: 14,
          borderTopWidth: 1,
          borderTopColor: "rgba(17, 38, 82, 0.8)",
        }}
      >
        {TRAINER_RANKS.map((r, i) => {
          const isDone = i < currentIdx;
          const isActive = i === currentIdx;
          const isLocked = i > currentIdx;
          const isLast = i === TRAINER_RANKS.length - 1;
          const connectorFilled = i < currentIdx;

          return (
            <React.Fragment key={r}>
              <View style={{ alignItems: "center", flex: 0 }}>
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    backgroundColor: isDone || isActive ? "#2563EB" : isLocked ? "#112652" : "rgba(212,168,67,0.12)",
                    borderWidth: isLocked ? 1 : 0,
                    borderColor: isLocked ? "#112652" : "rgba(212,168,67,0.25)",
                    alignItems: "center",
                    justifyContent: "center",
                    ...(isActive && { shadowColor: "#2563EB", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 6, elevation: 4 }),
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Exo2_700Bold",
                      fontSize: 8,
                      color: isDone || isActive ? "#F5F9FF" : isLocked ? "#445060" : "#D4A843",
                    }}
                  >
                    {RANK_ABBREVIATIONS[r]}
                  </Text>
                </View>
                <Text
                  style={{
                    fontFamily: "Exo2_700Bold",
                    fontSize: 8,
                    textAlign: "center",
                    lineHeight: 10,
                    marginTop: 4,
                    color: isDone ? "#5BA8DB" : isActive ? "#F5F9FF" : isLocked ? "#445060" : "#D4A843",
                  }}
                  numberOfLines={2}
                >
                  {r.replace(/ (.+)$/, "\n$1")}
                </Text>
              </View>
              {!isLast && (
                <View
                  style={{
                    flex: 1,
                    height: 2,
                    backgroundColor: connectorFilled ? "#2563EB" : "#112652",
                    marginHorizontal: 4,
                    marginBottom: 18,
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );
}
