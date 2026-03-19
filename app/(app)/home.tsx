import React, { useEffect, useState, useRef, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Platform,
  Image,
  Dimensions,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets, SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeInDown, SlideInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path } from "react-native-svg";
import {
  Calendar,
  MapPin,
  Users,
  Star,
  Trophy,
  Percent,
  Medal,
  Megaphone,
} from "lucide-react-native";
import { collection, getDocs, Timestamp } from "firebase/firestore";
import { db } from "../../src/lib/firebase";
import { useAuth } from "../../src/context/AuthContext";
import { getTournamentStatusFromDoc } from "@picklemon/shared";
import { PmCard } from "../../src/components/PmCard";
import { SectionHeader } from "../../src/components/SectionHeader";
import { RankJourneyCard } from "../../src/components/home/RankJourneyCard";
import { RankPill } from "../../src/components/ui/RankPill";
import { Button } from "../../src/components/ui/Button";
import { useCountdown } from "../../src/hooks/useCountdown";
import type { Tournament, TournamentType } from "../../src/types";

type TournamentWithId = Tournament & { id: string };

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const BANNER_HEIGHT = 140;

function CountUpNumber({ end, duration = 800 }: { end: number; duration?: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    setDisplay(0);
    const step = Math.max(1, Math.ceil(end / 20));
    const interval = setInterval(() => {
      setDisplay((p) => Math.min(p + step, end));
    }, duration / 20);
    return () => clearInterval(interval);
  }, [end, duration]);

  return (
    <Text style={{ fontFamily: "Exo2_900Black", fontSize: 24, color: "#F5F9FF" }}>
      {display}
    </Text>
  );
}

function FeaturedCardDecor() {
  return (
    <Svg
      width={200}
      height={200}
      style={{ position: "absolute", top: -30, right: -30, opacity: 0.08 }}
    >
      <Path
        d="M 100 0 A 100 100 0 0 1 200 100"
        stroke="#8EC8F0"
        strokeWidth={2}
        fill="none"
      />
      <Path
        d="M 120 0 A 120 120 0 0 1 240 120"
        stroke="#8EC8F0"
        strokeWidth={2}
        fill="none"
      />
    </Svg>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { trainerProfile } = useAuth();
  const [upcomingTournaments, setUpcomingTournaments] = useState<TournamentWithId[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadTournaments = async () => {
    try {
      const snap = await getDocs(collection(db, "tournaments"));
      const all = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as TournamentWithId[];
      const upcoming = all
        .filter((t) => getTournamentStatusFromDoc(t) === "upcoming")
        .sort((a, b) => {
          const aSec = ((a.startDate ?? a.date) as Timestamp)?.seconds ?? 0;
          const bSec = ((b.startDate ?? b.date) as Timestamp)?.seconds ?? 0;
          return aSec - bSec;
        })
        .slice(0, 10);
      setUpcomingTournaments(upcoming);
    } catch {
      setUpcomingTournaments([]);
    }
  };

  useEffect(() => {
    loadTournaments();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTournaments();
    setRefreshing(false);
  };

  const featuredEvent = upcomingTournaments.find((t) => t.featured) ?? upcomingTournaments[0];
  const fallbackDateRef = useRef(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));
  const featuredDate = useMemo(() => {
    if (featuredEvent?.date) {
      const ts = featuredEvent.date as Timestamp;
      return new Date(ts.seconds * 1000);
    }
    return fallbackDateRef.current;
  }, [featuredEvent?.id, (featuredEvent?.date as Timestamp)?.seconds]);
  const countdown = useCountdown(featuredDate);
  const upcomingList = upcomingTournaments.slice(0, 3);
  const isWeb = Platform.OS === "web";

  // Real stats from trainer profile
  const badgesCount = trainerProfile?.badgesEarned?.length ?? 0;
  const wins = trainerProfile?.wins ?? 0;
  const losses = trainerProfile?.losses ?? 0;
  const matchesPlayed = wins + losses;
  const winRate = matchesPlayed > 0 ? Math.round((wins / matchesPlayed) * 100) : 0;

  if (!trainerProfile) return null;

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: "#0B1A33" }}
      edges={["left", "right", "bottom"]}
    >
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: 96,
          paddingTop: 0,
          ...(isWeb && { maxWidth: 768, alignSelf: "center", width: "100%" }),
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
        {/* BANNER - extends to top of screen, overlaps status bar */}
        <View
          style={{
            marginHorizontal: -16,
            marginTop: 0,
            marginBottom: 0,
            width: SCREEN_WIDTH,
            height: BANNER_HEIGHT + insets.top,
            overflow: "hidden",
          }}
        >
          <Image
            source={require("../../src/assets/picklemonbanner.png")}
            style={{
              width: SCREEN_WIDTH,
              height: BANNER_HEIGHT + insets.top,
              resizeMode: "cover",
            }}
          />
          <LinearGradient
            colors={["transparent", "rgba(11, 26, 51, 0.6)", "#0B1A33"]}
            locations={[0.4, 0.75, 1]}
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: BANNER_HEIGHT * 0.7,
            }}
          />
        </View>

        {/* 0. WELCOME */}
        <View style={{ marginTop: 16, marginBottom: 20 }}>
          <Text
            style={{
              fontFamily: "Exo2_700Bold",
              fontSize: 24,
              color: "#F5F9FF",
            }}
          >
            Hello {trainerProfile.trainerName} trainer!
          </Text>
        </View>

        {/* 1. RANK JOURNEY */}
        <View style={{ marginBottom: 14 }}>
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
            Your rank journey
          </Text>
          <Animated.View entering={SlideInDown.duration(400).delay(200)}>
            <RankJourneyCard
              rank={trainerProfile.rank}
              totalXP={trainerProfile.totalXP ?? 0}
            />
          </Animated.View>
        </View>

        {/* 2. FEATURED */}
        {featuredEvent && (
        <Animated.View entering={FadeInDown.duration(400).delay(300)}>
          <Pressable onPress={() => featuredEvent?.id && router.push(`/(app)/tournaments/${featuredEvent.id}`)}>
            <View style={{ marginTop: 24, borderRadius: 18, overflow: "hidden" }}>
              {/* Poster area - 160px */}
              <View style={{ height: 160, position: "relative", overflow: "hidden" }}>
                {!!featuredEvent.posterUrl && featuredEvent.showPosterOnFeatured !== false ? (
                  <Image
                    source={{ uri: featuredEvent.posterUrl }}
                    style={{ width: "100%", height: "100%" }}
                    resizeMode="cover"
                  />
                ) : (
                  <LinearGradient
                    colors={["#060F1E", "#0B1A33", "#112652", "#1E5A9E", "#2563EB"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 20 }}
                  >
                    <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 9, letterSpacing: 2, color: "#FDCA5A", marginBottom: 5 }}>
                      ★ {((featuredEvent.type ?? "gym-challenge") === "grand-tournament" ? "Grand Tournament" : (featuredEvent.type ?? "gym-challenge") === "seasonal" ? "Seasonal" : "Gym Challenge").toUpperCase()}
                    </Text>
                    <Text
                      style={{ fontFamily: "Exo2_900Black", fontSize: 20, color: "#F5F9FF", textAlign: "center", lineHeight: 24 }}
                      numberOfLines={2}
                    >
                      {featuredEvent.name}
                    </Text>
                  </LinearGradient>
                )}
                <View style={{ position: "absolute", top: 10, left: 10 }}>
                  <View style={{ backgroundColor: "rgba(6,15,30,0.85)", borderRadius: 6, paddingVertical: 4, paddingHorizontal: 10 }}>
                    <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 9, letterSpacing: 1, color: "#FDCA5A" }}>★ Featured</Text>
                  </View>
                </View>
                <View
                  style={{
                    position: "absolute",
                    bottom: 10,
                    left: 10,
                    backgroundColor: "rgba(6,15,30,0.7)",
                    borderRadius: 6,
                    paddingVertical: 3,
                    paddingHorizontal: 8,
                  }}
                >
                  <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 9, letterSpacing: 1, color: "#FDCA5A" }}>
                    {featuredDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })} · {featuredEvent.location}
                  </Text>
                </View>
              </View>
              {/* Info block */}
              <View
                style={{
                  backgroundColor: "#0D1F3C",
                  borderWidth: 1,
                  borderColor: "rgba(17,38,82,0.9)",
                  borderTopWidth: 0,
                  paddingVertical: 12,
                  paddingHorizontal: 14,
                }}
              >
                <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 13, color: "#F5F9FF", marginBottom: 8 }} numberOfLines={2}>
                  {featuredEvent.name}
                </Text>
                <View style={{ marginBottom: 12, gap: 8 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <Calendar size={12} color="#8A9DB8" />
                    <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 11, color: "#8A9DB8" }}>
                      {featuredDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </Text>
                  </View>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <MapPin size={12} color="#8A9DB8" />
                    <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 11, color: "#8A9DB8" }} numberOfLines={1}>
                      {featuredEvent.location}
                    </Text>
                  </View>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <Users size={12} color="#8A9DB8" />
                    <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 11, color: "#8A9DB8" }}>
                      <Text style={{ color: "#5BA8DB", fontWeight: "500" }}>{featuredEvent.registeredTrainers?.length ?? 0}</Text>
                      {featuredEvent.maxTrainers != null ? `/${featuredEvent.maxTrainers}` : ""}
                    </Text>
                  </View>
                </View>
                <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
                  <View style={{ backgroundColor: "rgba(6,15,30,0.5)", borderRadius: 12, padding: 8, width: 64, alignItems: "center" }}>
                    <Text style={{ fontFamily: "Exo2_900Black", fontSize: 22, color: "#2563EB" }}>{String(countdown.days).padStart(2, "0")}</Text>
                    <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 9, color: "#8A9DB8", letterSpacing: 1 }}>DAYS</Text>
                  </View>
                  <View style={{ backgroundColor: "rgba(6,15,30,0.5)", borderRadius: 12, padding: 8, width: 64, alignItems: "center" }}>
                    <Text style={{ fontFamily: "Exo2_900Black", fontSize: 22, color: "#2563EB" }}>{String(countdown.hours).padStart(2, "0")}</Text>
                    <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 9, color: "#8A9DB8", letterSpacing: 1 }}>HRS</Text>
                  </View>
                  <View style={{ backgroundColor: "rgba(6,15,30,0.5)", borderRadius: 12, padding: 8, width: 64, alignItems: "center" }}>
                    <Text style={{ fontFamily: "Exo2_900Black", fontSize: 22, color: "#2563EB" }}>{String(countdown.mins).padStart(2, "0")}</Text>
                    <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 9, color: "#8A9DB8", letterSpacing: 1 }}>MIN</Text>
                  </View>
                </View>
                <View style={{ flexDirection: "row", gap: 12 }}>
                  <Button variant="gold" onPress={() => featuredEvent?.id && router.push(`/(app)/tournaments/${featuredEvent.id}`)}>
                    Register
                  </Button>
                  <Button variant="ghost" onPress={() => featuredEvent?.id && router.push(`/(app)/tournaments/${featuredEvent.id}`)}>
                    Details
                  </Button>
                </View>
              </View>
            </View>
          </Pressable>
        </Animated.View>
        )}

        {/* 3. STATS ROW */}
        <SectionHeader title="YOUR STATS" style={{ marginTop: 24, marginBottom: 12 }} />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
          <View
            style={{
              flex: 1,
              minWidth: "45%",
              backgroundColor: "#060F1E",
              borderWidth: 1,
              borderColor: "rgba(17, 38, 82, 0.25)",
              borderRadius: 20,
              padding: 16,
            }}
          >
            <Star size={18} color="#5BA8DB" style={{ marginBottom: 8 }} />
            <CountUpNumber end={badgesCount} />
            <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 11, color: "#8A9DB8", marginTop: 4 }}>
              Badges Earned
            </Text>
          </View>
          <View
            style={{
              flex: 1,
              minWidth: "45%",
              backgroundColor: "#060F1E",
              borderWidth: 1,
              borderColor: "rgba(17, 38, 82, 0.25)",
              borderRadius: 20,
              padding: 16,
            }}
          >
            <Trophy size={18} color="#2B7AC7" style={{ marginBottom: 8 }} />
            <CountUpNumber end={matchesPlayed} />
            <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 11, color: "#8A9DB8", marginTop: 4 }}>
              Matches Played
            </Text>
          </View>
          <View
            style={{
              flex: 1,
              minWidth: "45%",
              backgroundColor: "#060F1E",
              borderWidth: 1,
              borderColor: "rgba(17, 38, 82, 0.25)",
              borderRadius: 20,
              padding: 16,
            }}
          >
            <Percent
              size={18}
              color={winRate > 50 ? "#4ade80" : "#8A9DB8"}
              style={{ marginBottom: 8 }}
            />
            <Text
              style={{
                fontFamily: "Exo2_900Black",
                fontSize: 24,
                color: winRate > 50 ? "#4ade80" : "#8A9DB8",
              }}
            >
              {winRate}%
            </Text>
            <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 11, color: "#8A9DB8", marginTop: 4 }}>
              Win Rate
            </Text>
          </View>
          <View
            style={{
              flex: 1,
              minWidth: "45%",
              backgroundColor: "#060F1E",
              borderWidth: 1,
              borderColor: "rgba(17, 38, 82, 0.25)",
              borderRadius: 20,
              padding: 16,
            }}
          >
            <Medal size={18} color="#FDCA5A" style={{ marginBottom: 8 }} />
            <RankPill rank={trainerProfile.rank} />
            <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 11, color: "#8A9DB8", marginTop: 8 }}>
              Current Rank
            </Text>
          </View>
        </View>

        {/* 4. UPCOMING EVENTS */}
        <SectionHeader
          title="UPCOMING GYM CHALLENGES"
          actionLabel="See all"
          onAction={() => router.push("/(app)/tournaments")}
          style={{ marginTop: 24 }}
        />
        <View style={{ gap: 12 }}>
          {upcomingList.length === 0 ? (
            <View
              style={{
                backgroundColor: "#060F1E",
                borderRadius: 20,
                padding: 24,
                alignItems: "center",
                borderWidth: 1,
                borderColor: "rgba(17, 38, 82, 0.25)",
              }}
            >
              <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 14, color: "#8A9DB8" }}>
                No upcoming tournaments. Admins can create them from their profile.
              </Text>
            </View>
          ) : (
          upcomingList.map((ev) => {
            const ts = (ev.startDate ?? ev.date) as Timestamp;
            const d = new Date((ts?.seconds ?? 0) * 1000);
            const day = d.getDate();
            const month = d.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
            const isFull =
              ev.maxTrainers != null && (ev.registeredTrainers?.length ?? 0) >= ev.maxTrainers;
            const type = (ev.type ?? "gym-challenge") as TournamentType;
            const typeCol =
              type === "gym-challenge" ? "#5BA8DB" : type === "grand-tournament" ? "#FDCA5A" : "#2B7AC7";
            const typeText =
              type === "gym-challenge" ? "GYM CHALLENGE" : type === "grand-tournament" ? "GRAND TOURNAMENT" : "SEASONAL";
            const hasPoster = !!ev.posterUrl;
            return (
            <Pressable
              key={ev.id}
              onPress={() => router.push(`/(app)/tournaments/${ev.id}`)}
            >
            <View
              style={{
                flexDirection: "row",
                backgroundColor: "#060F1E",
                borderRadius: 20,
                overflow: "hidden",
              }}
            >
              {hasPoster ? (
                <Image
                  source={{ uri: ev.posterUrl }}
                  style={{ width: 80, height: "100%", minHeight: 100 }}
                  resizeMode="cover"
                />
              ) : (
                <View
                  style={{
                    width: 80,
                    backgroundColor: "#112652",
                    alignItems: "center",
                    justifyContent: "center",
                    minHeight: 100,
                  }}
                >
                  <Text style={{ fontFamily: "Exo2_900Black", fontSize: 28, color: "#F5F9FF" }}>{day}</Text>
                  <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 11, color: "#8A9DB8" }}>{month}</Text>
                </View>
              )}
              <View style={{ flex: 1, padding: 14, justifyContent: "center" }}>
                <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 11, color: "#5BA8DB", marginBottom: 2 }}>
                  {month} {day}
                </Text>
                <Text
                  style={{ fontFamily: "Exo2_700Bold", fontSize: 15, color: "#F5F9FF", lineHeight: 20 }}
                  numberOfLines={2}
                >
                  {ev.name}
                </Text>
                <Text
                  style={{ fontFamily: "DMSans_400Regular", fontSize: 12, color: "#8A9DB8", marginTop: 3 }}
                  numberOfLines={1}
                >
                  {ev.location}
                </Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 }}>
                  <View
                    style={{
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                      borderRadius: 999,
                      backgroundColor: `${typeCol}33`,
                    }}
                  >
                    <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 9, color: typeCol, letterSpacing: 0.5 }}>
                      {typeText}
                    </Text>
                  </View>
                </View>
              </View>
              <View style={{ justifyContent: "center", paddingRight: 14 }}>
                {isFull ? (
                  <View
                    style={{
                      backgroundColor: "#112652",
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: 8,
                    }}
                  >
                    <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 12, color: "#445060" }}>
                      Full
                    </Text>
                  </View>
                ) : (
                  <Button
                    variant="primary"
                    onPress={() => router.push(`/(app)/tournaments/${ev.id}`)}
                  >
                    Register
                  </Button>
                )}
              </View>
            </View>
            </Pressable>
          );
          })
          )}
        </View>

        {/* 5. LEADERBOARD */}
        <SectionHeader
          title="TOP TRAINERS"
          actionLabel="Full board"
          onAction={() => {}}
          style={{ marginTop: 24 }}
        />
        <View
          style={{
            backgroundColor: "#060F1E",
            borderRadius: 20,
            padding: 24,
            alignItems: "center",
            borderWidth: 1,
            borderColor: "rgba(17, 38, 82, 0.25)",
          }}
        >
          <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 14, color: "#8A9DB8" }}>
            No rankings yet. Compete in tournaments to climb the board!
          </Text>
        </View>

        {/* 6. ANNOUNCEMENTS */}
        <SectionHeader title="FROM PICKLEMON HQ" style={{ marginTop: 24 }} />
        <View
          style={{
            backgroundColor: "#060F1E",
            borderRadius: 20,
            padding: 24,
            alignItems: "center",
            borderWidth: 1,
            borderColor: "rgba(17, 38, 82, 0.25)",
          }}
        >
          <Megaphone size={24} color="#445060" style={{ marginBottom: 8 }} />
          <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 14, color: "#8A9DB8" }}>
            No announcements yet.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
