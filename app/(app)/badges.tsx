import React, { useState } from "react";
import { View, Text, ScrollView, RefreshControl, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Award } from "lucide-react-native";
import { useAuth } from "../../src/context/AuthContext";
import { XpReferenceCard } from "../../src/components/home/XpReferenceCard";
import { BADGE_PREVIEW_IMAGE } from "../../src/constants/badges";

export default function BadgesScreen() {
  const insets = useSafeAreaInsets();
  const { trainerProfile } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const badgesEarned = trainerProfile?.badgesEarned ?? [];
  const hasBadges = badgesEarned.length > 0;

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 400));
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#0B1A33" }}
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingTop: insets.top + 16,
        paddingBottom: 96,
      }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#5BA8DB"
        />
      }
    >
      <Text
        style={{
          fontFamily: "Exo2_700Bold",
          fontSize: 11,
          color: "#5BA8DB",
          textTransform: "uppercase",
          letterSpacing: 2,
          marginBottom: 4,
        }}
      >
        BADGES
      </Text>
      <Text
        style={{
          fontFamily: "Exo2_700Bold",
          fontSize: 24,
          color: "#F5F9FF",
          marginBottom: 24,
        }}
      >
        Your collection
      </Text>

      {/* Badges earned */}
      <Text
        style={{
          fontFamily: "Exo2_700Bold",
          fontSize: 10,
          color: "#5BA8DB",
          textTransform: "uppercase",
          letterSpacing: 2,
          marginBottom: 10,
        }}
      >
        Badges earned
      </Text>
      {hasBadges ? (
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 24,
          }}
        >
          {badgesEarned.map((id) => (
            <View
              key={id}
              style={{
                width: 72,
                height: 72,
                borderRadius: 16,
                backgroundColor: "#112652",
                borderWidth: 1,
                borderColor: "rgba(17, 38, 82, 0.5)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Award size={28} color="#5BA8DB" />
            </View>
          ))}
        </View>
      ) : (
        <View
          style={{
            backgroundColor: "#060F1E",
            borderWidth: 1,
            borderColor: "rgba(17, 38, 82, 0.25)",
            borderRadius: 20,
            padding: 32,
            alignItems: "center",
            marginBottom: 24,
          }}
        >
          <Image
            source={BADGE_PREVIEW_IMAGE}
            style={{ width: 96, height: 64, opacity: 0.85, marginBottom: 16, alignSelf: "center" }}
            resizeMode="contain"
          />
          <Text
            style={{
              fontFamily: "Exo2_700Bold",
              fontSize: 16,
              color: "#8A9DB8",
              marginBottom: 8,
              textAlign: "center",
            }}
          >
            No badges yet
          </Text>
          <Text
            style={{
              fontFamily: "DMSans_400Regular",
              fontSize: 14,
              color: "#8A9DB8",
              textAlign: "center",
            }}
          >
            Compete in tournaments to earn badges and level up your trainer rank.
          </Text>
        </View>
      )}

      {/* XP per placement reference */}
      <Text
        style={{
          fontFamily: "Exo2_700Bold",
          fontSize: 10,
          color: "#5BA8DB",
          textTransform: "uppercase",
          letterSpacing: 2,
          marginBottom: 10,
        }}
      >
        XP you can earn per event
      </Text>
      <XpReferenceCard />
    </ScrollView>
  );
}
