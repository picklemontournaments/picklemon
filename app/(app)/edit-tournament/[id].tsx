import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
  Image,
  Switch,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { db } from "../../../src/lib/firebase";
import { CalendarPicker } from "../../../src/components/CalendarPicker";
import { useAuth } from "../../../src/context/AuthContext";
import { Plus, Trash2, Pencil, ImageIcon } from "lucide-react-native";
import { AuthFormField } from "../../../src/components/auth";
import { Button } from "../../../src/components/ui";
import { BracketFormModal, type BracketFormData } from "../../../src/components/BracketFormModal";
import { SelectDropdown } from "../../../src/components/SelectDropdown";
import { TOURNAMENT_TYPES } from "@picklemon/shared";
import type { TournamentType, Bracket } from "../../../src/types";
import { uploadTournamentPoster } from "../../../src/lib/uploadTournamentPoster";

type BracketFormItem = Bracket & { id?: string };

export default function EditTournamentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { updateTournament, trainerProfile } = useAuth();

  const [name, setName] = useState("");
  const [type, setType] = useState<TournamentType>("gym-challenge");
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [location, setLocation] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [prizeDescription, setPrizeDescription] = useState("");
  const [featured, setFeatured] = useState(false);
  const [brackets, setBrackets] = useState<BracketFormItem[]>([]);
  const [bracketModalVisible, setBracketModalVisible] = useState(false);
  const [editingBracketIndex, setEditingBracketIndex] = useState<number | null>(null);
  const [posterUri, setPosterUri] = useState<string | null>(null);
  const [existingPosterUrl, setExistingPosterUrl] = useState<string | null>(null);
  const [showPosterOnFeatured, setShowPosterOnFeatured] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pickPoster = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 5],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setPosterUri(result.assets[0].uri);
      // Default to ON when selecting a new poster.
      setShowPosterOnFeatured(true);
    }
  };

  const loadTournament = useCallback(async () => {
    if (!id) {
      setLoadError("Invalid tournament ID");
      return;
    }
    setLoadError(null);
    try {
      const tournamentSnap = await getDoc(doc(db, "tournaments", id));
      if (!tournamentSnap.exists()) {
        setLoadError("Tournament not found");
        return;
      }
      const data = tournamentSnap.data();
      const startTs = (data.startDate ?? data.date) as { seconds?: number };
      const endTs = (data.endDate ?? data.date) as { seconds?: number };
      setName(data.name ?? "");
      setType((data.type as TournamentType) ?? "gym-challenge");
      setStartDate(startTs?.seconds ? new Date(startTs.seconds * 1000) : null);
      setEndDate(endTs?.seconds ? new Date(endTs.seconds * 1000) : null);
      setLocation(data.location ?? "");
      setAddress(data.address ?? "");
      setCity(data.city ?? "");
      setState(data.state ?? "");
      setPrizeDescription(data.prizeDescription ?? "");
      setFeatured(data.featured ?? false);
      setExistingPosterUrl(data.posterUrl ?? null);
      const hasPoster = !!data.posterUrl;
      setShowPosterOnFeatured(data.showPosterOnFeatured ?? hasPoster);

      const bracketsSnap = await getDocs(collection(db, "tournaments", id, "brackets"));
      const loadedBrackets: BracketFormItem[] = bracketsSnap.docs.map((d) => {
        const b = d.data();
        return {
          id: d.id,
          name: b.name ?? "",
          division: (b.division as Bracket["division"]) ?? "mixed",
          format: (b.format as Bracket["format"]) ?? "singles",
          playerCount: b.playerCount ?? 16,
          level: (b.level as Bracket["level"]) ?? "intermediate",
          bracketFormat: (b.bracketFormat as Bracket["bracketFormat"]) ?? "single-elimination",
          cost: b.cost ?? 0,
          date: b.date,
          startTime: b.startTime,
          prizes: b.prizes,
        };
      });
      setBrackets(loadedBrackets.length ? loadedBrackets : []);
      setLoaded(true);
    } catch {
      setLoadError("Failed to load tournament");
      setLoaded(true);
    }
  }, [id]);

  useEffect(() => {
    loadTournament();
  }, [loadTournament]);

  const handleSubmit = async () => {
    setError(null);
    if (!id) return;
    if (!name.trim()) {
      setError("Tournament name is required.");
      return;
    }
    if (!startDate) {
      setError("Start date is required.");
      return;
    }
    if (!endDate) {
      setError("End date is required.");
      return;
    }
    if (endDate < startDate) {
      setError("End date must be on or after start date.");
      return;
    }
    if (!location.trim()) {
      setError("Location is required.");
      return;
    }
    if (!trainerProfile?.admin) {
      setError("Admin access required.");
      return;
    }

    const validBrackets: (Bracket & { id?: string })[] = [];
    for (let i = 0; i < brackets.length; i++) {
      const b = brackets[i];
      if (!b.name.trim()) {
        setError(`Bracket ${i + 1}: Name is required.`);
        return;
      }
      if (b.playerCount < 2) {
        setError(`Bracket ${i + 1}: Player count must be at least 2.`);
        return;
      }
      if (b.cost < 0) {
        setError(`Bracket ${i + 1}: Cost cannot be negative.`);
        return;
      }
      validBrackets.push({
        id: b.id,
        name: b.name.trim(),
        division: b.division,
        format: b.format,
        playerCount: b.playerCount,
        level: b.level,
        bracketFormat: b.bracketFormat,
        cost: b.cost,
        ...(b.date && { date: b.date instanceof Date ? b.date : new Date((b.date as { seconds: number }).seconds * 1000) }),
        ...(b.startTime && { startTime: b.startTime }),
        ...(b.prizes?.length && { prizes: b.prizes }),
      });
    }

    setLoading(true);
    try {
      let posterUrl: string | undefined;
      if (posterUri) {
        posterUrl = await uploadTournamentPoster(id, posterUri);
      } else if (existingPosterUrl) {
        posterUrl = existingPosterUrl;
      }
      await updateTournament(id, {
        name: name.trim(),
        type,
        startDate,
        endDate,
        location: location.trim(),
        address: address.trim() || undefined,
        city: city.trim() || undefined,
        state: state.trim() || undefined,
        prizeDescription: prizeDescription.trim() || undefined,
        featured,
        brackets: validBrackets,
        posterUrl,
        showPosterOnFeatured,
      });
      router.back();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loadError) {
    return (
      <View style={{ flex: 1, backgroundColor: "#0B1A33", justifyContent: "center", alignItems: "center", padding: 24 }}>
        <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 16, color: "#8A9DB8", textAlign: "center", marginBottom: 16 }}>
          {loadError}
        </Text>
        <Pressable onPress={() => router.back()}>
          <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 14, color: "#5BA8DB" }}>← Back</Text>
        </Pressable>
      </View>
    );
  }

  if (!loaded && !loadError) {
    return (
      <View style={{ flex: 1, backgroundColor: "#0B1A33", justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#5BA8DB" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#0B1A33" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: insets.top + 16,
          paddingBottom: 96,
          ...(Platform.OS === "web" && { maxWidth: 480, alignSelf: "center", width: "100%" }),
        }}
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={() => router.back()} hitSlop={8} style={{ alignSelf: "flex-start", marginBottom: 24 }}>
          <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 14, color: "#5BA8DB" }}>
            ← Back
          </Text>
        </Pressable>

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
          EDIT TOURNAMENT
        </Text>
        <Text
          style={{
            fontFamily: "Exo2_700Bold",
            fontSize: 24,
            color: "#F5F9FF",
            marginBottom: 24,
          }}
        >
          Update event details
        </Text>

        <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 13, color: "#8A9DB8", marginBottom: 8 }}>
          Tournament Poster (optional)
        </Text>
        <Pressable
          onPress={pickPoster}
          style={{
            width: "100%",
            height: 160,
            borderRadius: 14,
            borderWidth: 2,
            borderColor: (posterUri || existingPosterUrl) ? "#5BA8DB" : "rgba(91, 168, 219, 0.4)",
            borderStyle: (posterUri || existingPosterUrl) ? "solid" : "dashed",
            backgroundColor: "#112652",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            marginBottom: 16,
          }}
        >
          {(posterUri || existingPosterUrl) ? (
            <Image
              source={{ uri: posterUri ?? existingPosterUrl! }}
              style={{ width: "100%", height: "100%" }}
              resizeMode="cover"
            />
          ) : (
            <View style={{ alignItems: "center", gap: 6 }}>
              <ImageIcon size={28} color="#5BA8DB" />
              <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 13, color: "#5BA8DB" }}>
                Tap to upload poster
              </Text>
            </View>
          )}
        </Pressable>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
            paddingVertical: 6,
          }}
        >
          <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 13, color: "#8A9DB8" }}>
            Show poster art on featured card
          </Text>
          <Switch
            value={showPosterOnFeatured}
            onValueChange={setShowPosterOnFeatured}
            disabled={!posterUri && !existingPosterUrl}
            trackColor={{ false: "rgba(68,80,96,0.8)", true: "#FDCA5A" }}
            thumbColor={showPosterOnFeatured ? "#060F1E" : "#8A9DB8"}
          />
        </View>

        <AuthFormField
          label="Tournament Name"
          value={name}
          onChangeText={setName}
          placeholder="Austin Open Spring 2025"
        />

        <SelectDropdown
          label="Type"
          value={type}
          options={TOURNAMENT_TYPES}
          onSelect={setType}
        />

        <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 13, color: "#8A9DB8", marginBottom: 8 }}>
          Start Date
        </Text>
        <Pressable
          onPress={() => setShowStartDatePicker(true)}
          style={{
            backgroundColor: "#112652",
            borderWidth: 1.5,
            borderColor: "rgba(69, 80, 96, 0.7)",
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 12,
            marginBottom: 16,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text
            style={{
              fontFamily: "DMSans_400Regular",
              fontSize: 16,
              color: startDate ? "#EFF4F8" : "#8A9DB8",
            }}
          >
            {startDate
              ? startDate.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
              : "Select start date"}
          </Text>
          <Text style={{ color: "#5BA8DB", fontSize: 18 }}>▾</Text>
        </Pressable>
        <CalendarPicker
          value={startDate}
          onSelect={setStartDate}
          visible={showStartDatePicker}
          onClose={() => setShowStartDatePicker(false)}
        />

        <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 13, color: "#8A9DB8", marginBottom: 8 }}>
          End Date
        </Text>
        <Pressable
          onPress={() => setShowEndDatePicker(true)}
          style={{
            backgroundColor: "#112652",
            borderWidth: 1.5,
            borderColor: "rgba(69, 80, 96, 0.7)",
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 12,
            marginBottom: 16,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text
            style={{
              fontFamily: "DMSans_400Regular",
              fontSize: 16,
              color: endDate ? "#EFF4F8" : "#8A9DB8",
            }}
          >
            {endDate
              ? endDate.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
              : "Select end date"}
          </Text>
          <Text style={{ color: "#5BA8DB", fontSize: 18 }}>▾</Text>
        </Pressable>
        <CalendarPicker
          value={endDate}
          onSelect={setEndDate}
          visible={showEndDatePicker}
          onClose={() => setShowEndDatePicker(false)}
        />

        <AuthFormField
          label="Location"
          value={location}
          onChangeText={setLocation}
          placeholder="Eastside Pickleclub, Austin TX"
        />

        <AuthFormField
          label="Address (for map / directions)"
          value={address}
          onChangeText={setAddress}
          placeholder="123 Main St, Austin, TX 78701"
        />

        <View style={{ flexDirection: "row", gap: 12 }}>
          <View style={{ flex: 1 }}>
            <AuthFormField
              label="City"
              value={city}
              onChangeText={setCity}
              placeholder="Austin"
            />
          </View>
          <View style={{ flex: 1 }}>
            <AuthFormField
              label="State"
              value={state}
              onChangeText={setState}
              placeholder="TX"
            />
          </View>
        </View>

        <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 13, color: "#8A9DB8", marginBottom: 8 }}>
          Prize Description (optional)
        </Text>
        <TextInput
          value={prizeDescription}
          onChangeText={setPrizeDescription}
          placeholder="Trophy + $100 prize pool"
          placeholderTextColor="#8A9DB8"
          multiline
          numberOfLines={3}
          style={{
            backgroundColor: "#112652",
            borderWidth: 1.5,
            borderColor: "rgba(69, 80, 96, 0.7)",
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 12,
            color: "#EFF4F8",
            fontFamily: "DMSans_400Regular",
            fontSize: 16,
            minHeight: 80,
            textAlignVertical: "top",
            marginBottom: 16,
          }}
        />

        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 24, gap: 12 }}>
          <Pressable
            onPress={() => setFeatured(!featured)}
            style={{
              width: 24,
              height: 24,
              borderRadius: 6,
              borderWidth: 2,
              borderColor: featured ? "#2563EB" : "#445060",
              backgroundColor: featured ? "#2563EB" : "transparent",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {featured && <Text style={{ color: "#F5F9FF", fontSize: 14 }}>✓</Text>}
          </Pressable>
          <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 14, color: "#8A9DB8" }}>
            Feature on home screen
          </Text>
        </View>

        <Text
          style={{
            fontFamily: "Exo2_700Bold",
            fontSize: 14,
            color: "#5BA8DB",
            marginBottom: 12,
          }}
        >
          Brackets
        </Text>
        {brackets.map((bracket, idx) => (
          <View
            key={bracket.id ?? idx}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: "#112652",
              borderRadius: 12,
              padding: 16,
              marginBottom: 12,
              borderWidth: 1,
              borderColor: "rgba(17, 38, 82, 0.5)",
            }}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: "DMSans_500Medium", fontSize: 16, color: "#F5F9FF" }}>
                {bracket.name || "Unnamed bracket"}
              </Text>
              <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 14, color: "#5BA8DB", marginTop: 2 }}>
                {bracket.cost > 0 ? `$${bracket.cost}` : "Free"}
              </Text>
            </View>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Pressable
                onPress={() => {
                  setEditingBracketIndex(idx);
                  setBracketModalVisible(true);
                }}
                hitSlop={8}
                style={{ padding: 4 }}
              >
                <Pencil size={18} color="#5BA8DB" />
              </Pressable>
              <Pressable
                onPress={() => setBrackets((prev) => prev.filter((_, i) => i !== idx))}
                hitSlop={8}
                style={{ padding: 4 }}
              >
                <Trash2 size={18} color="#f87171" />
              </Pressable>
            </View>
          </View>
        ))}
        <Pressable
          onPress={() => {
            setEditingBracketIndex(null);
            setBracketModalVisible(true);
          }}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            paddingVertical: 12,
            marginBottom: 24,
            borderWidth: 2,
            borderColor: "#2563EB",
            borderStyle: "dashed",
            borderRadius: 12,
          }}
        >
          <Plus size={20} color="#5BA8DB" />
          <Text style={{ fontFamily: "DMSans_500Medium", fontSize: 14, color: "#5BA8DB" }}>Add Bracket</Text>
        </Pressable>

        <BracketFormModal
          visible={bracketModalVisible}
          bracket={
            editingBracketIndex !== null
              ? brackets[editingBracketIndex]
              : { name: "", division: "mixed", format: "singles", playerCount: 16, level: "intermediate", bracketFormat: "single-elimination", cost: 0 }
          }
          title={editingBracketIndex !== null ? "Edit Bracket" : "Add Bracket"}
          onSave={(data: BracketFormData) => {
            const idx = editingBracketIndex;
            if (idx !== null) {
              setBrackets((prev) => {
                const next = [...prev];
                next[idx] = { ...data, id: prev[idx].id };
                return next;
              });
            } else {
              setBrackets((prev) => [...prev, { ...data }]);
            }
            setBracketModalVisible(false);
            setEditingBracketIndex(null);
          }}
          onClose={() => {
            setBracketModalVisible(false);
            setEditingBracketIndex(null);
          }}
          onDelete={
            editingBracketIndex !== null
              ? () => {
                  setBrackets((prev) => prev.filter((_, i) => i !== editingBracketIndex));
                  setBracketModalVisible(false);
                  setEditingBracketIndex(null);
                }
              : undefined
          }
        />

        {error && (
          <View
            style={{
              backgroundColor: "rgba(127, 29, 29, 0.3)",
              borderWidth: 1,
              borderColor: "rgba(239, 68, 68, 0.4)",
              borderRadius: 12,
              paddingHorizontal: 12,
              paddingVertical: 8,
              marginBottom: 16,
            }}
          >
            <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 13, color: "#fca5a5" }}>
              {error}
            </Text>
          </View>
        )}

        <Button variant="gold" fullWidth onPress={handleSubmit} loading={loading}>
          Save Changes
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
