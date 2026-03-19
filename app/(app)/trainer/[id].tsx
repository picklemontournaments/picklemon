import React, { useEffect, useState, useCallback } from "react";
import { View, Text, SafeAreaView, Platform, ActivityIndicator, Pressable } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { TrainerProfileView } from "@/components/profile/TrainerProfileView";
import type { Trainer } from "@/types";

export default function TrainerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [trainer, setTrainer] = useState<Trainer | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTrainer = useCallback(async () => {
    if (!id) {
      setLoading(false);
      setError("Invalid trainer ID");
      return;
    }
    const trainerRef = doc(db, "trainers", id);
    try {
      const snap = await getDoc(trainerRef);
      if (snap.exists()) {
        setTrainer({ id: snap.id, ...snap.data() } as Trainer);
        setError(null);
      } else {
        setError("Trainer not found");
        setTrainer(null);
      }
    } catch {
      setError("Failed to load trainer");
      setTrainer(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    loadTrainer();
  }, [loadTrainer]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTrainer();
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#0B1A33", justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#5BA8DB" />
      </SafeAreaView>
    );
  }

  if (error || !trainer) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#0B1A33", justifyContent: "center", alignItems: "center" }}>
        <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 18, color: "#F5F9FF" }}>
          {error ?? "Trainer not found"}
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#0B1A33" }}>
      <View
        style={{
          flex: 1,
          paddingTop: insets.top + 16,
          ...(Platform.OS === "web" && { maxWidth: 768, alignSelf: "center", width: "100%" }),
        }}
      >
        <Pressable
          onPress={() => router.back()}
          style={{ flexDirection: "row", alignItems: "center", marginBottom: 8, paddingHorizontal: 16 }}
          hitSlop={8}
        >
          <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 14, color: "#5BA8DB" }}>← Back</Text>
        </Pressable>
        <TrainerProfileView
          trainer={trainer}
          isOwnProfile={false}
          onRefresh={onRefresh}
          refreshing={refreshing}
        />
      </View>
    </SafeAreaView>
  );
}
