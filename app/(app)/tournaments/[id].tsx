import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  SafeAreaView,
  Pressable,
  Modal,
  Platform,
  ActivityIndicator,
  Share,
  Linking,
  RefreshControl,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import MapView, { Marker } from "react-native-maps";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { ChevronDown, Calendar, Clock, Users, Award, Trophy, MapPin } from "lucide-react-native";
import { db } from "../../../src/lib/firebase";
import { geocodeAddress } from "../../../src/lib/geocoding";
import { Button } from "../../../src/components/ui/Button";
import {
  DIVISION_COLORS,
  DIVISION_LABELS,
  XP_PER_PLACEMENT,
} from "../../../src/constants/xpPerPlacement";
import type {
  Tournament,
  TournamentType,
  Bracket,
  BracketLevel,
  BracketFormatType,
} from "../../../src/types";

function formatDate(ts: { seconds?: number } | undefined): string {
  if (!ts?.seconds) return "TBD";
  const d = new Date(ts.seconds * 1000);
  return d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(t?: string): string {
  if (!t) return "TBD";
  const [h, m] = t.split(":");
  const hour = parseInt(h ?? "0", 10);
  const am = hour < 12;
  const h12 = hour % 12 || 12;
  return `${h12}:${m ?? "00"} ${am ? "AM" : "PM"}`;
}

function typeLabel(t: TournamentType): string {
  if (t === "gym-challenge") return "Gym Challenge";
  if (t === "grand-tournament") return "Grand Tournament";
  return "Seasonal";
}

function bracketFormatLabel(f: BracketFormatType): string {
  if (f === "single-elimination") return "Single Elim";
  if (f === "double-elimination") return "Double Elim";
  return "Round Robin";
}

function buildMapSearchString(tData: Record<string, unknown> | undefined): string {
  if (!tData) return "";
  const address = (tData.address as string)?.trim();
  const location = (tData.location as string)?.trim();
  const city = (tData.city as string)?.trim();
  const state = (tData.state as string)?.trim();
  const parts = [address || location, city, state].filter(Boolean);
  return parts.join(", ");
}

export default function TournamentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [tournament, setTournament] = useState<(Tournament & { id: string }) | null>(null);
  const [brackets, setBrackets] = useState<(Bracket & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [posterModalVisible, setPosterModalVisible] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  const loadData = useCallback(async () => {
    if (!id) {
      setError("Invalid tournament ID");
      setLoading(false);
      return;
    }
    setCoords(null);
    try {
      const tournamentSnap = await getDoc(doc(db, "tournaments", id));
      if (!tournamentSnap.exists()) {
        setError("Tournament not found");
        setLoading(false);
        return;
      }
      const tData = tournamentSnap.data();
      setTournament({
        id: tournamentSnap.id,
        ...tData,
      } as Tournament & { id: string });

      const addr = buildMapSearchString(tData);
      if (addr) {
        geocodeAddress(addr).then((c) => c && setCoords(c));
      }

      const bracketsSnap = await getDocs(collection(db, "tournaments", id, "brackets"));
      const list = bracketsSnap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as (Bracket & { id: string })[];
      setBrackets(list);
      setError(null);
    } catch {
      setError("Failed to load tournament");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const onShare = async () => {
    if (!tournament) return;
    try {
      await Share.share({
        message: `Check out ${tournament.name} - ${tournament.location}`,
        title: tournament.name,
      });
    } catch {}
  };

  const onGetDirections = () => {
    const addr = (tournament as Tournament & { address?: string })?.address ?? tournament?.location ?? "";
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr)}`;
    Linking.openURL(url);
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#0B1A33", justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#5BA8DB" />
      </SafeAreaView>
    );
  }

  if (error || !tournament) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#0B1A33", justifyContent: "center", alignItems: "center" }}>
        <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 18, color: "#F5F9FF" }}>
          {error ?? "Tournament not found"}
        </Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: 16 }}>
          <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 14, color: "#5BA8DB" }}>← Back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const type = (tournament.type ?? "gym-challenge") as TournamentType;
  const startTs = (tournament.startDate ?? tournament.date) as { seconds?: number };
  const checkIn = (tournament as Tournament & { checkInTime?: string }).checkInTime;
  const registered = tournament.registeredTrainers?.length ?? 0;
  const maxTrainers = tournament.maxTrainers ?? (brackets.reduce((s, b) => s + b.playerCount, 0) || 64);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#060F1E" }}>
      {/* Top nav - sticky */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          paddingVertical: 10,
          paddingTop: insets.top + 10,
          backgroundColor: "#060F1E",
          borderBottomWidth: 1,
          borderBottomColor: "rgba(17, 38, 82, 0.5)",
        }}
      >
        <Pressable onPress={() => router.push("/(app)/tournaments")} hitSlop={8} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 16, color: "#5BA8DB" }}>‹</Text>
          <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 15, color: "#5BA8DB" }}>Tournaments</Text>
        </Pressable>
        <Pressable
          onPress={onShare}
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: "#112652",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 14, color: "#8A9DB8" }}>↗</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingBottom: 96,
          ...(Platform.OS === "web" && { maxWidth: 768, alignSelf: "center", width: "100%" }),
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#5BA8DB" />
        }
      >
        {/* Poster hero */}
        <Pressable onPress={() => setPosterModalVisible(true)} style={{ margin: 16, marginBottom: 16 }}>
          <View style={{ height: 180, borderRadius: 16, overflow: "hidden" }}>
            <LinearGradient
              colors={["#0B1A33", "#112652", "#1E5A9E", "#2563EB"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 20 }}
            >
              {/* Decorative arcs */}
              <View
                style={{
                  position: "absolute",
                  top: -40,
                  right: -40,
                  width: 180,
                  height: 180,
                  borderRadius: 90,
                  borderWidth: 30,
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
                  borderWidth: 30,
                  borderColor: "rgba(142, 200, 240, 0.04)",
                }}
              />
              <View
                style={{
                  position: "absolute",
                  bottom: -50,
                  left: -50,
                  width: 200,
                  height: 200,
                  borderRadius: 100,
                  borderWidth: 24,
                  borderColor: "rgba(37, 99, 235, 0.08)",
                }}
              />
              <Text
                style={{
                  fontFamily: "Exo2_700Bold",
                  fontSize: 9,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                  color: "#FDCA5A",
                  marginBottom: 6,
                }}
              >
                ★ {typeLabel(type)}
              </Text>
              <Text
                style={{
                  fontFamily: "Exo2_900Black",
                  fontSize: 22,
                  color: "#F5F9FF",
                  textAlign: "center",
                  lineHeight: 26,
                }}
              >
                {tournament.name}
              </Text>
              <Text
                style={{
                  fontFamily: "Exo2_700Bold",
                  fontSize: 11,
                  color: "#8EC8F0",
                  marginTop: 8,
                  letterSpacing: 0.5,
                }}
              >
                {formatDate(startTs)} · {tournament.location}
              </Text>
            </LinearGradient>
            {tournament.featured && (
              <View
                style={{
                  position: "absolute",
                  top: 12,
                  left: 12,
                  backgroundColor: "rgba(253, 202, 90, 0.15)",
                  borderWidth: 1,
                  borderColor: "rgba(253, 202, 90, 0.35)",
                  borderRadius: 99,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Exo2_700Bold",
                    fontSize: 9,
                    letterSpacing: 1,
                    textTransform: "uppercase",
                    color: "#FDCA5A",
                  }}
                >
                  ★ Featured
                </Text>
              </View>
            )}
            <View
              style={{
                position: "absolute",
                bottom: 10,
                right: 10,
                backgroundColor: "rgba(6, 15, 30, 0.6)",
                borderRadius: 6,
                paddingHorizontal: 8,
                paddingVertical: 4,
              }}
            >
              <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 10, color: "#8A9DB8" }}>
                ⛶ View poster
              </Text>
            </View>
          </View>
        </Pressable>

        {/* Content */}
        <View style={{ paddingHorizontal: 16, paddingBottom: 32 }}>
          {/* Badges row - use first bracket for division/XP or defaults */}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
            <View
              style={{
                paddingHorizontal: 12,
                paddingVertical: 5,
                borderRadius: 99,
                backgroundColor: "rgba(253, 202, 90, 0.12)",
                borderWidth: 1,
                borderColor: "rgba(253, 202, 90, 0.25)",
              }}
            >
              <Text
                style={{
                  fontFamily: "Exo2_700Bold",
                  fontSize: 10,
                  letterSpacing: 1.2,
                  textTransform: "uppercase",
                  color: "#FDCA5A",
                }}
              >
                {typeLabel(type)}
              </Text>
            </View>
            {brackets[0] && (
              <>
                <View
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 5,
                    borderRadius: 99,
                    backgroundColor: `${DIVISION_COLORS[brackets[0].level as BracketLevel]}1A`,
                    borderWidth: 1,
                    borderColor: `${DIVISION_COLORS[brackets[0].level as BracketLevel]}40`,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Exo2_700Bold",
                      fontSize: 10,
                      letterSpacing: 0.8,
                      textTransform: "uppercase",
                      color: DIVISION_COLORS[brackets[0].level as BracketLevel],
                    }}
                  >
                    {DIVISION_LABELS[brackets[0].level as BracketLevel]}
                  </Text>
                </View>
                <View
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 5,
                    borderRadius: 99,
                    backgroundColor: "rgba(37, 99, 235, 0.12)",
                    borderWidth: 1,
                    borderColor: "rgba(37, 99, 235, 0.25)",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Exo2_700Bold",
                      fontSize: 10,
                      letterSpacing: 0.5,
                      textTransform: "uppercase",
                      color: "#5BA8DB",
                    }}
                  >
                    {XP_PER_PLACEMENT[brackets[0].level as BracketLevel]["1st"]} XP 1st
                  </Text>
                </View>
              </>
            )}
          </View>

          {/* Meta grid */}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
            <MetaCard icon={<Calendar size={14} color="#8A9DB8" />} label="Date" value={formatDate(startTs)} />
            <MetaCard icon={<Clock size={14} color="#8A9DB8" />} label="Check-in" value={formatTime(checkIn)} sky />
            <MetaCard
              icon={<Users size={14} color="#8A9DB8" />}
              label="Trainers"
              value={` / ${maxTrainers}`}
              highlight={String(registered)}
            />
            <MetaCard
              icon={<Award size={14} color="#8A9DB8" />}
              label="Format"
              value={brackets[0] ? bracketFormatLabel(brackets[0].bracketFormat) : "—"}
            />
          </View>

          {/* Prize strip */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              backgroundColor: "rgba(17, 38, 82, 0.8)",
              borderWidth: 1,
              borderColor: "rgba(253, 202, 90, 0.2)",
              borderRadius: 14,
              padding: 14,
              marginBottom: 16,
            }}
          >
            <Trophy size={24} color="#FDCA5A" />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 13, color: "#FDCA5A", marginBottom: 3 }}>
                Champion Prize
              </Text>
              <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 12, color: "#8A9DB8", lineHeight: 18 }}>
                {tournament.prizeDescription ?? "Trophy + XP + Exclusive Badge"}
              </Text>
            </View>
          </View>

          {/* Location */}
          <Text
            style={{
              fontFamily: "Exo2_700Bold",
              fontSize: 10,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: "#5BA8DB",
              marginBottom: 10,
            }}
          >
            Location
          </Text>
          <View
            style={{
              height: 180,
              borderRadius: 14,
              overflow: "hidden",
              borderWidth: 1,
              borderColor: "rgba(17, 38, 82, 0.9)",
              backgroundColor: "#0D1F3C",
              marginBottom: 16,
            }}
          >
            {coords ? (
              <MapView
                style={{ flex: 1 }}
                initialRegion={{
                  latitude: coords.lat,
                  longitude: coords.lng,
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }}
                scrollEnabled={false}
                zoomEnabled={false}
                rotateEnabled={false}
                pitchEnabled={false}
                pointerEvents="none"
                {...(Platform.OS === "android" && { liteMode: true })}
              >
                <Marker
                  coordinate={{ latitude: coords.lat, longitude: coords.lng }}
                  title={tournament.location}
                />
              </MapView>
            ) : (
              <View
                style={{
                  flex: 1,
                  backgroundColor: "#0D1F3C",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <MapPin size={24} color="#445060" />
                <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 11, color: "#445060", marginTop: 4 }}>
                  Loading map…
                </Text>
              </View>
            )}
            <View
              style={{
                position: "absolute",
                bottom: 10,
                left: 12,
                backgroundColor: "rgba(6, 15, 30, 0.85)",
                borderRadius: 8,
                paddingHorizontal: 10,
                paddingVertical: 5,
              }}
            >
              <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 11, color: "#F5F9FF" }}>
                {tournament.location}
              </Text>
              <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 10, color: "#8A9DB8" }}>
                {(tournament as Tournament & { address?: string }).address ?? tournament.location}
              </Text>
            </View>
            <Pressable
              onPress={onGetDirections}
              style={{
                position: "absolute",
                bottom: 10,
                right: 10,
                backgroundColor: "#2563EB",
                borderRadius: 8,
                paddingHorizontal: 10,
                paddingVertical: 5,
              }}
            >
              <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 10, color: "#fff" }}>
                Directions ›
              </Text>
            </Pressable>
          </View>

          {/* Brackets */}
          <Text
            style={{
              fontFamily: "Exo2_700Bold",
              fontSize: 10,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: "#5BA8DB",
              marginBottom: 10,
            }}
          >
            Brackets
          </Text>
          {brackets.length === 0 ? (
            <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 14, color: "#8A9DB8" }}>
              No brackets yet
            </Text>
          ) : (
            <View style={{ gap: 8 }}>
              {brackets.map((b, i) => (
                <BracketCard
                  key={b.id ?? b.name}
                  bracket={b}
                  isFeatured={tournament.featured === true && i === 0}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Poster modal */}
      <Modal
        visible={posterModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPosterModalVisible(false)}
      >
        <Pressable
          onPress={() => setPosterModalVisible(false)}
          style={{
            flex: 1,
            backgroundColor: "rgba(6, 15, 30, 0.92)",
            justifyContent: "center",
            alignItems: "center",
            padding: 20,
          }}
        >
          <Pressable onPress={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 340 }}>
            <LinearGradient
              colors={["#0B1A33", "#1E5A9E", "#2563EB"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                borderRadius: 20,
                padding: 32,
                paddingTop: 48,
                borderWidth: 1,
                borderColor: "rgba(91, 168, 219, 0.2)",
              }}
            >
              <Pressable
                onPress={() => setPosterModalVisible(false)}
                style={{
                  position: "absolute",
                  top: 12,
                  right: 12,
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: "rgba(6, 15, 30, 0.7)",
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 1,
                  borderColor: "rgba(17, 38, 82, 0.8)",
                }}
              >
                <Text style={{ fontSize: 14, color: "#8A9DB8" }}>✕</Text>
              </Pressable>
              <Text
                style={{
                  fontFamily: "Exo2_700Bold",
                  fontSize: 9,
                  letterSpacing: 2.5,
                  textTransform: "uppercase",
                  color: "#FDCA5A",
                  marginBottom: 10,
                }}
              >
                ★ {typeLabel(type)} · {formatDate(startTs).split(" ")[0]}
              </Text>
              <Text
                style={{
                  fontFamily: "Exo2_900Black",
                  fontSize: 26,
                  color: "#F5F9FF",
                  lineHeight: 30,
                  marginBottom: 12,
                }}
              >
                {tournament.name}
              </Text>
              <View style={{ gap: 6, marginBottom: 20 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Calendar size={14} color="#8A9DB8" />
                  <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 13, color: "#8A9DB8" }}>
                    {formatDate(startTs)}
                  </Text>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <MapPin size={14} color="#8A9DB8" />
                  <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 13, color: "#8A9DB8" }}>
                    {tournament.location}
                  </Text>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Clock size={14} color="#8A9DB8" />
                  <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 13, color: "#8A9DB8" }}>
                    Check-in {formatTime(checkIn)} · Play starts {formatTime(brackets[0]?.startTime)}
                  </Text>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Award size={14} color="#8A9DB8" />
                  <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 13, color: "#8A9DB8" }}>
                    {brackets[0] ? bracketFormatLabel(brackets[0].bracketFormat) : "—"}
                  </Text>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Users size={14} color="#8A9DB8" />
                  <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 13, color: "#8A9DB8" }}>
                    {maxTrainers} trainers max · {registered} registered
                  </Text>
                </View>
              </View>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                <View
                  style={{
                    backgroundColor: "rgba(253, 202, 90, 0.12)",
                    borderWidth: 1,
                    borderColor: "rgba(253, 202, 90, 0.3)",
                    borderRadius: 99,
                    paddingHorizontal: 12,
                    paddingVertical: 4,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Exo2_700Bold",
                      fontSize: 10,
                      letterSpacing: 1,
                      textTransform: "uppercase",
                      color: "#FDCA5A",
                    }}
                  >
                    {typeLabel(type)}
                  </Text>
                </View>
                {brackets[0] && (
                  <View
                    style={{
                      backgroundColor: `${DIVISION_COLORS[brackets[0].level as BracketLevel]}1A`,
                      borderWidth: 1,
                      borderColor: `${DIVISION_COLORS[brackets[0].level as BracketLevel]}40`,
                      borderRadius: 99,
                      paddingHorizontal: 12,
                      paddingVertical: 4,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: "Exo2_700Bold",
                        fontSize: 10,
                        letterSpacing: 0.8,
                        textTransform: "uppercase",
                        color: DIVISION_COLORS[brackets[0].level as BracketLevel],
                      }}
                    >
                      {DIVISION_LABELS[brackets[0].level as BracketLevel]}
                    </Text>
                  </View>
                )}
              </View>
            </LinearGradient>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

function MetaCard({
  icon,
  label,
  value,
  sky,
  highlight,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sky?: boolean;
  highlight?: string;
}) {
  const valueColor = sky ? "#5BA8DB" : "#F5F9FF";
  return (
    <View
      style={{
        flex: 1,
        minWidth: "45%",
        backgroundColor: "#0D1F3C",
        borderWidth: 1,
        borderColor: "rgba(17, 38, 82, 0.9)",
        borderRadius: 12,
        padding: 10,
      }}
    >
      <View style={{ marginBottom: 4 }}>{icon}</View>
      <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 10, color: "#8A9DB8", marginBottom: 2 }}>
        {label}
      </Text>
      {highlight ? (
        <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 13, color: valueColor }}>
          <Text style={{ color: "#5BA8DB" }}>{highlight}</Text>
          {value.replace(highlight, "")}
        </Text>
      ) : (
        <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 13, color: valueColor }}>{value}</Text>
      )}
    </View>
  );
}

function BracketCard({
  bracket,
  isFeatured,
}: {
  bracket: Bracket & { id: string };
  isFeatured?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  const enrolled = bracket.enrolledTrainers?.length ?? 0;
  const max = bracket.playerCount;
  const isFull = enrolled >= max;
  const level = bracket.level as BracketLevel;
  const divColor = DIVISION_COLORS[level];

  return (
    <View
      style={{
        backgroundColor: "#0D1F3C",
        borderWidth: 1,
        borderColor: "rgba(17, 38, 82, 0.9)",
        borderRadius: 14,
        overflow: "hidden",
      }}
    >
      <Pressable
        onPress={() => setExpanded(!expanded)}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          padding: 12,
          paddingHorizontal: 14,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 14, color: "#F5F9FF" }}>
            {bracket.name}
          </Text>
        </View>
        <View
          style={{
            backgroundColor: `${divColor}1A`,
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 99,
          }}
        >
          <Text
            style={{
              fontFamily: "Exo2_700Bold",
              fontSize: 9,
              letterSpacing: 0.8,
              textTransform: "uppercase",
              color: divColor,
            }}
          >
            {DIVISION_LABELS[level]}
          </Text>
        </View>
        <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 12, color: "#8A9DB8" }}>
          <Text style={{ fontFamily: "Exo2_700Bold", color: "#5BA8DB" }}>{enrolled}</Text> / {max}
        </Text>
        <View style={{ transform: [{ rotate: expanded ? "180deg" : "0deg" }] }}>
          <ChevronDown size={14} color="#8A9DB8" />
        </View>
      </Pressable>

      {expanded && (
        <View style={{ borderTopWidth: 1, borderTopColor: "rgba(17, 38, 82, 0.8)" }}>
          {/* Bracket details */}
          <View
            style={{
              padding: 14,
              paddingBottom: 8,
              gap: 6,
              borderBottomWidth: enrolled > 0 ? 1 : 0,
              borderBottomColor: "rgba(17, 38, 82, 0.5)",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Award size={12} color="#8A9DB8" />
              <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 12, color: "#8A9DB8" }}>
                Format: <Text style={{ fontFamily: "Exo2_700Bold", color: "#F5F9FF" }}>{bracketFormatLabel(bracket.bracketFormat)}</Text>
              </Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Calendar size={12} color="#8A9DB8" />
              <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 12, color: "#8A9DB8" }}>
                Date: <Text style={{ fontFamily: "Exo2_700Bold", color: "#F5F9FF" }}>{formatDate(bracket.date as { seconds?: number })}</Text>
              </Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Clock size={12} color="#8A9DB8" />
              <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 12, color: "#8A9DB8" }}>
                Start: <Text style={{ fontFamily: "Exo2_700Bold", color: "#F5F9FF" }}>{formatTime(bracket.startTime)}</Text>
              </Text>
            </View>
          </View>
          {/* Enrolled trainers */}
          {enrolled > 0 && (
            <View style={{ padding: 14, paddingTop: 8 }}>
              <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 12, color: "#8A9DB8" }}>
                {enrolled} trainer{enrolled !== 1 ? "s" : ""} enrolled
              </Text>
            </View>
          )}
          <View className="mx-3.5 mb-3">
            <Button
              variant={isFull ? "secondary" : "gold"}
              disabled={isFull}
              fullWidth
              onPress={() => {}}
            >
              {isFull ? "Bracket Full" : "Register for this bracket"}
            </Button>
          </View>
          {!isFull && (
            <Text
              style={{
                fontFamily: "DMSans_400Regular",
                fontSize: 11,
                color: "#8A9DB8",
                textAlign: "center",
                paddingBottom: 12,
              }}
            >
              <Text style={{ fontFamily: "Exo2_700Bold", color: "#5BA8DB" }}>{max - enrolled}</Text> spots
              remaining
            </Text>
          )}
        </View>
      )}
    </View>
  );
}
