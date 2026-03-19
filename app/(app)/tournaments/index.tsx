import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  SafeAreaView,
  Pressable,
  Platform,
  ActivityIndicator,
  RefreshControl,
  Image,
  TextInput,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { collection, getDocs, Timestamp } from "firebase/firestore";
import { LinearGradient } from "expo-linear-gradient";
import { Calendar, MapPin, Users } from "lucide-react-native";
import { db } from "../../../src/lib/firebase";
import { Button } from "../../../src/components/ui";
import { getTournamentStatusFromDoc } from "@picklemon/shared";
import type { Tournament, TournamentType } from "../../../src/types";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PADDING = 16;
const GAP = 8;
const CARD_WIDTH = (SCREEN_WIDTH - PADDING * 2 - GAP) / 2;

function formatDateShort(ts: Timestamp | { seconds: number }) {
  const d = new Date((ts as Timestamp).seconds * 1000);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatDateLong(ts: Timestamp | { seconds: number }) {
  const d = new Date((ts as Timestamp).seconds * 1000);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function typeLabel(t: TournamentType): string {
  if (t === "gym-challenge") return "Gym Challenge";
  if (t === "grand-tournament") return "Grand Tournament";
  return "Seasonal";
}

function typeColor(t: TournamentType): string {
  if (t === "gym-challenge") return "#5BA8DB";
  if (t === "grand-tournament") return "#FDCA5A";
  return "#2B7AC7";
}

const GRADIENTS = [
  ["#060F1E", "#112652", "#1E5A9E"],
  ["#0B1A33", "#1a2a4a", "#2563EB"],
  ["#060F1E", "#0d1a2e", "#2B7AC7"],
  ["#0B1A33", "#112652", "#5BA8DB"],
] as const;

export default function TournamentsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [tournaments, setTournaments] = useState<(Tournament & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<TournamentType | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const loadTournaments = async () => {
    try {
      const snap = await getDocs(collection(db, "tournaments"));
      const list = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as (Tournament & { id: string })[];
      list.sort((a, b) => {
        const aSec = ((a.startDate ?? a.date) as { seconds?: number })?.seconds ?? 0;
        const bSec = ((b.startDate ?? b.date) as { seconds?: number })?.seconds ?? 0;
        return aSec - bSec;
      });
      setTournaments(list);
    } catch {
      setTournaments([]);
    } finally {
      setLoading(false);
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

  const upcoming = tournaments.filter((t) => getTournamentStatusFromDoc(t) === "upcoming");
  const filteredUpcoming =
    filter === "all"
      ? upcoming
      : upcoming.filter((t) => (t.type ?? "gym-challenge") === filter);
  const searchFiltered =
    searchQuery.trim() === ""
      ? filteredUpcoming
      : filteredUpcoming.filter(
          (t) =>
            t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            t.location.toLowerCase().includes(searchQuery.toLowerCase())
        );

  const featuredEvent = upcoming.find((t) => t.featured) ?? upcoming[0];

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#0B1A33", justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#5BA8DB" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#0B1A33" }}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: PADDING,
          paddingTop: insets.top + 10,
          paddingBottom: 96,
          ...(Platform.OS === "web" && { maxWidth: 480, alignSelf: "center", width: "100%" }),
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#5BA8DB" />
        }
      >
        {/* Top nav */}
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 16, color: "#F5F9FF" }}>Tournaments</Text>
          <Pressable
            style={{
              backgroundColor: "#112652",
              borderWidth: 1,
              borderColor: "rgba(91,168,219,0.2)",
              borderRadius: 20,
              paddingVertical: 6,
              paddingHorizontal: 12,
            }}
          >
            <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 11, color: "#5BA8DB" }}>Filter</Text>
          </Pressable>
        </View>

        {/* Search */}
        <View
          style={{
            backgroundColor: "#0D1F3C",
            borderWidth: 1,
            borderColor: "rgba(17,38,82,0.9)",
            borderRadius: 12,
            paddingVertical: 10,
            paddingHorizontal: 14,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            marginBottom: 14,
          }}
        >
          <Text style={{ fontSize: 14, color: "#445060" }}>⌕</Text>
          <TextInput
            placeholder="Search for events..."
            placeholderTextColor="#445060"
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={{
              flex: 1,
              fontFamily: "DMSans_400Regular",
              fontSize: 13,
              color: "#F5F9FF",
              padding: 0,
            }}
          />
        </View>

        {/* Filter chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginHorizontal: -PADDING, marginBottom: 16 }}
          contentContainerStyle={{ paddingHorizontal: PADDING, gap: 6, flexDirection: "row" }}
        >
          {(["all", "gym-challenge", "grand-tournament", "seasonal"] as const).map((f) => (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={{
                borderRadius: 99,
                paddingVertical: 5,
                paddingHorizontal: 12,
                backgroundColor: filter === f ? "#2563EB" : "#0D1F3C",
                borderWidth: filter === f ? 0 : 1,
                borderColor: "rgba(17,38,82,0.9)",
              }}
            >
              <Text
                style={{
                  fontFamily: "Exo2_700Bold",
                  fontSize: 10,
                  letterSpacing: 0.5,
                  color: filter === f ? "#FFF" : "#8A9DB8",
                }}
              >
                {f === "all" ? "All" : typeLabel(f)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {tournaments.length === 0 ? (
          <View
            style={{
              backgroundColor: "#060F1E",
              borderRadius: 18,
              padding: 32,
              alignItems: "center",
              borderWidth: 1,
              borderColor: "rgba(17, 38, 82, 0.25)",
            }}
          >
            <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 18, color: "#F5F9FF", marginBottom: 8 }}>
              No tournaments yet
            </Text>
            <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 14, color: "#8A9DB8", textAlign: "center" }}>
              Tournaments launching soon. Check back to sign up!
            </Text>
          </View>
        ) : (
          <>
            {/* Featured */}
            {featuredEvent && (
              <>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 10, letterSpacing: 2, color: "#5BA8DB", textTransform: "uppercase" }}>
                    Featured
                  </Text>
                </View>
                <FeaturedCard
                  tournament={featuredEvent}
                  onPress={() => router.push(`/(app)/tournaments/${featuredEvent.id}`)}
                />
                <View style={{ height: 14 }} />
              </>
            )}

            {/* Upcoming */}
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 10, letterSpacing: 2, color: "#5BA8DB", textTransform: "uppercase" }}>
                Upcoming
              </Text>
              <Text style={{ fontSize: 12, color: "#5BA8DB" }}>See all →</Text>
            </View>

            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: GAP }}>
              {searchFiltered
                .filter((t) => t.id !== featuredEvent?.id)
                .slice(0, 20)
                .map((t, idx) => (
                  <GridCard
                    key={t.id}
                    tournament={t}
                    index={idx}
                    onPress={() => router.push(`/(app)/tournaments/${t.id}`)}
                  />
                ))}
            </View>

            {searchFiltered.filter((t) => t.id !== featuredEvent?.id).length === 0 && featuredEvent && (
              <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 13, color: "#8A9DB8", textAlign: "center", marginTop: 12 }}>
                No other upcoming events
              </Text>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function FeaturedCard({
  tournament,
  onPress,
}: {
  tournament: Tournament & { id: string };
  onPress: () => void;
}) {
  const ts = (tournament.startDate ?? tournament.date) as Timestamp | { seconds: number };
  const d = new Date((ts?.seconds ?? 0) * 1000);
  const type = (tournament.type ?? "gym-challenge") as TournamentType;
  const registered = tournament.registeredTrainers?.length ?? 0;
  const max = tournament.maxTrainers;
  const isFull = max != null && registered >= max;
  const hasPoster =
    !!tournament.posterUrl && tournament.showPosterOnFeatured !== false;
  const spotsLeft = max != null ? max - registered : null;

  return (
    <Pressable onPress={onPress}>
      <View style={{ borderRadius: 18, overflow: "hidden" }}>
        {/* Poster area - 160px */}
        <View style={{ height: 160, position: "relative", overflow: "hidden" }}>
          {hasPoster ? (
            <Image
              source={{ uri: tournament.posterUrl }}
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
                ★ {typeLabel(type).toUpperCase()}
              </Text>
              <Text
                style={{ fontFamily: "Exo2_900Black", fontSize: 20, color: "#F5F9FF", textAlign: "center", lineHeight: 24 }}
                numberOfLines={2}
              >
                {tournament.name}
              </Text>
            </LinearGradient>
          )}
          {/* Overlays */}
          <View style={{ position: "absolute", top: 10, left: 10 }}>
            <View
              style={{
                backgroundColor: "rgba(6,15,30,0.85)",
                borderRadius: 6,
                paddingVertical: 4,
                paddingHorizontal: 10,
              }}
            >
              <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 9, letterSpacing: 1, color: "#FDCA5A" }}>
                ★ Featured
              </Text>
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
              {formatDateShort(ts)} · {tournament.location}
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
          <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 8, gap: 8 }}>
            <Text
              style={{ fontFamily: "Exo2_700Bold", fontSize: 13, color: "#F5F9FF", flex: 1, lineHeight: 18 }}
              numberOfLines={2}
            >
              {tournament.name}
            </Text>
            {isFull ? (
              <View style={{ backgroundColor: "#112652", borderRadius: 8, paddingVertical: 6, paddingHorizontal: 12 }}>
                <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 12, color: "#445060" }}>Full</Text>
              </View>
            ) : (
              <Button variant="primary" onPress={onPress} style={{ flexShrink: 0 }}>
                Register
              </Button>
            )}
          </View>
          <View style={{ marginBottom: 8, gap: 6 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Calendar size={12} color="#8A9DB8" />
              <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 11, color: "#8A9DB8" }}>
                {formatDateLong(ts)}
              </Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <MapPin size={12} color="#8A9DB8" />
              <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 11, color: "#8A9DB8" }} numberOfLines={1}>
                {tournament.location}
              </Text>
            </View>
            {max != null && (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Users size={12} color="#8A9DB8" />
                <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 11, color: "#8A9DB8" }}>
                  <Text style={{ color: "#5BA8DB", fontWeight: "500" }}>{registered}</Text>/{max}
                </Text>
              </View>
            )}
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <View
              style={{
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 99,
                backgroundColor: `${typeColor(type)}20`,
              }}
            >
              <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 9, letterSpacing: 0.8, color: typeColor(type) }}>
                {typeLabel(type).toUpperCase()}
              </Text>
            </View>
            {spotsLeft != null && spotsLeft > 0 && (
              <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 10, color: "#8A9DB8", marginLeft: "auto" }}>
                <Text style={{ color: "#5BA8DB", fontFamily: "Exo2_700Bold" }}>{spotsLeft}</Text> spots left
              </Text>
            )}
          </View>
        </View>
      </View>
    </Pressable>
  );
}

function GridCard({
  tournament,
  index,
  onPress,
}: {
  tournament: Tournament & { id: string };
  index: number;
  onPress: () => void;
}) {
  const ts = (tournament.startDate ?? tournament.date) as Timestamp | { seconds: number };
  const d = new Date((ts?.seconds ?? 0) * 1000);
  const type = (tournament.type ?? "gym-challenge") as TournamentType;
  const registered = tournament.registeredTrainers?.length ?? 0;
  const max = tournament.maxTrainers;
  const isFull = max != null && registered >= max;
  const hasPoster = !!tournament.posterUrl;
  const gradient = GRADIENTS[index % GRADIENTS.length];

  return (
    <Pressable onPress={onPress} style={{ width: CARD_WIDTH }}>
      <View style={{ borderRadius: 14, overflow: "hidden" }}>
        {/* Poster area - 100px */}
        <View style={{ height: 100, position: "relative", overflow: "hidden" }}>
          {hasPoster ? (
            <Image
              source={{ uri: tournament.posterUrl }}
              style={{ width: "100%", height: "100%" }}
              resizeMode="cover"
            />
          ) : (
            <LinearGradient
              colors={[...gradient]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 10 }}
            >
              <View
                style={{
                  position: "absolute",
                  top: -20,
                  right: -20,
                  width: 100,
                  height: 100,
                  borderRadius: 50,
                  borderWidth: 16,
                  borderColor: "rgba(142,200,240,0.07)",
                }}
              />
              <Text
                style={{
                  fontFamily: "Exo2_900Black",
                  fontSize: 13,
                  color: "#F5F9FF",
                  textAlign: "center",
                  lineHeight: 16,
                }}
                numberOfLines={2}
              >
                {tournament.name}
              </Text>
            </LinearGradient>
          )}
          {tournament.featured && (
            <View
              style={{
                position: "absolute",
                top: 7,
                left: 7,
                backgroundColor: "rgba(6,15,30,0.85)",
                borderRadius: 4,
                paddingVertical: 2,
                paddingHorizontal: 6,
              }}
            >
              <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 7, letterSpacing: 0.8, color: "#FDCA5A" }}>
                ★ Featured
              </Text>
            </View>
          )}
        </View>

        {/* Info block */}
        <View
          style={{
            backgroundColor: "#0D1F3C",
            borderWidth: 1,
            borderColor: "rgba(17,38,82,0.9)",
            borderTopWidth: 0,
            padding: 10,
          }}
        >
          <Text
            style={{ fontFamily: "Exo2_700Bold", fontSize: 11, color: "#F5F9FF", lineHeight: 14, marginBottom: 5 }}
            numberOfLines={2}
          >
            {tournament.name}
          </Text>
          <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 10, color: "#8A9DB8", marginBottom: 6 }}>
            <Text style={{ color: "#5BA8DB" }}>{formatDateShort(ts)}</Text> · {tournament.location}
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View
              style={{
                paddingHorizontal: 6,
                paddingVertical: 2,
                borderRadius: 99,
                backgroundColor: `${typeColor(type)}20`,
              }}
            >
              <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 7, letterSpacing: 0.5, color: typeColor(type) }}>
                {typeLabel(type).toUpperCase()}
              </Text>
            </View>
            {isFull ? (
              <View style={{ backgroundColor: "#112652", borderRadius: 6, paddingVertical: 4, paddingHorizontal: 10 }}>
                <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 10, color: "#445060" }}>Full</Text>
              </View>
            ) : (
              <Button variant={tournament.featured ? "gold" : "primary"} onPress={onPress} size="sm">
                Register
              </Button>
            )}
          </View>
        </View>
      </View>
    </Pressable>
  );
}
