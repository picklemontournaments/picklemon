import React, { useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import {
  XP_PER_PLACEMENT,
  PLACEMENT_LABELS,
  DIVISION_COLORS,
  DIVISION_LABELS,
} from "../../constants/xpPerPlacement";
import type { BracketLevel } from "../../types";

const DIVISION_ORDER: BracketLevel[] = [
  "beginner",
  "intermediate",
  "advanced",
  "competitive",
  "pro",
];

const PLACEMENT_ORDER = [
  "1st",
  "2nd",
  "3rd",
  "4th",
  "5th",
  "6th",
  "round-of-16",
  "participant",
] as const;

export function XpReferenceCard() {
  const [selectedLevel, setSelectedLevel] = useState<BracketLevel>("beginner");
  const color = DIVISION_COLORS[selectedLevel];
  const data = XP_PER_PLACEMENT[selectedLevel];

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
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginBottom: 14 }}
        contentContainerStyle={{ gap: 5, paddingRight: 8 }}
      >
        {DIVISION_ORDER.map((level) => (
          <Pressable
            key={level}
            onPress={() => setSelectedLevel(level)}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 5,
              borderRadius: 99,
              backgroundColor: selectedLevel === level ? color : "rgba(17, 38, 82, 0.8)",
            }}
          >
            <Text
              style={{
                fontFamily: "Exo2_700Bold",
                fontSize: 10,
                letterSpacing: 0.5,
                color: selectedLevel === level ? (level === "pro" ? "#060F1E" : "#F5F9FF") : "#8A9DB8",
              }}
            >
              {DIVISION_LABELS[level]}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={{ borderBottomWidth: 1, borderBottomColor: "rgba(17, 38, 82, 0.9)", paddingBottom: 8, marginBottom: 4 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text
            style={{
              fontFamily: "Exo2_700Bold",
              fontSize: 10,
              letterSpacing: 0.8,
              textTransform: "uppercase",
              color: "#8A9DB8",
            }}
          >
            Placement
          </Text>
          <Text
            style={{
              fontFamily: "Exo2_700Bold",
              fontSize: 10,
              letterSpacing: 0.8,
              textTransform: "uppercase",
              color: "#8A9DB8",
            }}
          >
            XP earned
          </Text>
        </View>
      </View>

      {PLACEMENT_ORDER.map((placement) => {
        const xp = data[placement];
        const placeNum = placement === "1st" ? 1 : placement === "2nd" ? 2 : placement === "3rd" ? 3 : placement === "4th" ? 4 : placement === "5th" ? 5 : placement === "6th" ? 6 : placement === "round-of-16" ? 7 : 8;
        return (
          <View
            key={placement}
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingVertical: 9,
              borderBottomWidth: 1,
              borderBottomColor: "rgba(17, 38, 82, 0.5)",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <View
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 6,
                  backgroundColor: "rgba(17, 38, 82, 0.8)",
                  borderWidth: 1,
                  borderColor: "rgba(17, 38, 82, 0.9)",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    fontFamily: "Exo2_900Black",
                    fontSize: 9,
                    color: placeNum <= 3 ? "#FDCA5A" : "#445060",
                  }}
                >
                  {placeNum}
                </Text>
              </View>
              <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 12, color: "#8A9DB8" }}>
                {PLACEMENT_LABELS[placement]}
              </Text>
            </View>
            <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 14, color }}>
              +{xp}{" "}
              <Text style={{ fontSize: 10, color: "#445060", fontFamily: "Exo2_700Bold" }}>XP</Text>
            </Text>
          </View>
        );
      })}
    </View>
  );
}
