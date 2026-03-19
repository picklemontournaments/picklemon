import React, { useState, useEffect, useCallback } from "react";
import { View, Text, Pressable, Image, Alert } from "react-native";
import { useRouter } from "expo-router";
import Animated, { FadeIn, SlideInRight } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../src/context/AuthContext";
import { AuthBackground, AuthFormCard, AuthFormField } from "../../src/components/auth";
import { PicklemonLogo } from "../../src/components/PicklemonLogo";
import { Button } from "../../src/components/ui";
import { uploadProfilePhoto } from "../../src/lib/uploadProfilePhoto";

export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { createTrainer, checkTrainerNameAvailable } = useAuth();

  const { currentUser } = useAuth();
  const [trainerName, setTrainerName] = useState("");
  const [profilePhotoUri, setProfilePhotoUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [nameAvailable, setNameAvailable] = useState<boolean | null>(null);
  const [nameCheckTimer, setNameCheckTimer] = useState<ReturnType<typeof setTimeout> | null>(null);

  const checkName = useCallback(async (name: string) => {
    if (!name || name.length < 2) {
      setNameAvailable(null);
      return;
    }
    try {
      const ok = await checkTrainerNameAvailable(name.trim());
      setNameAvailable(ok);
    } catch {
      setNameAvailable(null);
    }
  }, [checkTrainerNameAvailable]);

  useEffect(() => {
    if (nameCheckTimer) clearTimeout(nameCheckTimer);
    const t = setTimeout(() => checkName(trainerName), 500);
    setNameCheckTimer(t);
    return () => clearTimeout(t);
  }, [trainerName, checkName]);

  const pickImage = useCallback(async () => {
    try {
      const ImagePicker = await import("expo-image-picker");
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission needed", "Please allow access to your photos to set a profile picture.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        setProfilePhotoUri(result.assets[0].uri);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      Alert.alert("Error", msg || "Failed to open photo library.");
    }
  }, []);

  const handleSubmit = async () => {
    setAuthError(null);
    if (!trainerName.trim() || trainerName.length < 2 || nameAvailable === false) return;
    setLoading(true);
    try {
      const uid = currentUser?.uid;
      if (!uid) throw new Error("Not signed in");
      let avatarUrl: string | undefined;
      if (profilePhotoUri) {
        avatarUrl = await uploadProfilePhoto(uid, profilePhotoUri);
      }
      await createTrainer({
        trainerName: trainerName.trim(),
        ...(avatarUrl ? { avatarUrl } : {}),
      });
      router.replace("/(app)");
    } catch {
      setAuthError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#0B1A33", paddingTop: insets.top }}>
      <AuthBackground />
      <AuthFormCard>
        <Animated.View
          entering={FadeIn.duration(300)}
          style={{ alignItems: "center", marginBottom: 24 }}
        >
          <PicklemonLogo color="#F5F9FF" width={180} height={36} />
        </Animated.View>

        <Animated.View entering={SlideInRight.duration(300)}>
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
            CHOOSE YOUR NAME
          </Text>
          <Text
            style={{
              fontFamily: "Exo2_700Bold",
              fontSize: 22,
              color: "#F5F9FF",
              marginBottom: 8,
            }}
          >
            How rivals will know you.
          </Text>
          <Text
            style={{
              fontFamily: "DMSans_400Regular",
              fontSize: 14,
              color: "#8A9DB8",
              marginBottom: 24,
            }}
          >
            One last thing — choose your trainer identity.
          </Text>

          <AuthFormField
            label="Trainer Name"
            value={trainerName}
            onChangeText={setTrainerName}
            placeholder="TrainerName"
            autoCapitalize="none"
            status={
              nameAvailable === true
                ? "available"
                : nameAvailable === false
                  ? "taken"
                  : undefined
            }
          />

          <Text
            style={{
              fontFamily: "DMSans_400Regular",
              fontSize: 13,
              color: "#8A9DB8",
              marginBottom: 12,
            }}
          >
            Profile Picture (optional)
          </Text>
          <Pressable
            onPress={pickImage}
            style={{
              width: 96,
              height: 96,
              borderRadius: 48,
              backgroundColor: "#112652",
              borderWidth: 2,
              borderColor: profilePhotoUri ? "#5BA8DB" : "rgba(91, 168, 219, 0.4)",
              borderStyle: profilePhotoUri ? "solid" : "dashed",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 24,
              overflow: "hidden",
            }}
          >
            {profilePhotoUri ? (
              <Image
                source={{ uri: profilePhotoUri }}
                style={{ width: 96, height: 96 }}
                resizeMode="cover"
              />
            ) : (
              <Text
                style={{
                  fontFamily: "Exo2_900Black",
                  fontSize: 28,
                  color: "#5BA8DB",
                }}
              >
                {trainerName.trim() ? trainerName.trim().substring(0, 2).toUpperCase() : "?"}
              </Text>
            )}
          </Pressable>

          {authError && (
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
              <Text
                style={{
                  fontFamily: "DMSans_400Regular",
                  fontSize: 13,
                  color: "#fca5a5",
                }}
              >
                {authError}
              </Text>
            </View>
          )}

          <Button
            variant="gold"
            fullWidth
            onPress={handleSubmit}
            loading={loading}
            disabled={
              !trainerName.trim() ||
              trainerName.length < 2 ||
              nameAvailable === false
            }
          >
            Start Your Journey
          </Button>
        </Animated.View>
      </AuthFormCard>
    </View>
  );
}
