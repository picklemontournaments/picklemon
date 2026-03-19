import React, { useState, useEffect, useCallback } from "react";
import { View, Text, Pressable, Image, Platform, Alert } from "react-native";
import { useRouter } from "expo-router";
import Animated, {
  FadeIn,
  SlideInRight,
  SlideOutLeft,
  withSpring,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../src/context/AuthContext";
import { AuthBackground, AuthFormCard, AuthFormField } from "../../src/components/auth";
import { Button } from "../../src/components/ui";
import { uploadProfilePhoto } from "../../src/lib/uploadProfilePhoto";

type PasswordStrength = "weak" | "fair" | "strong" | "very-strong";

function getPasswordStrength(pw: string): PasswordStrength {
  if (!pw) return "weak";
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^a-zA-Z0-9]/.test(pw)) score++;
  if (score <= 1) return "weak";
  if (score <= 2) return "fair";
  if (score <= 4) return "strong";
  return "very-strong";
}

const STRENGTH_COLORS: Record<PasswordStrength, string> = {
  weak: "#f87171",
  fair: "#D4A843",
  strong: "#5BA8DB",
  "very-strong": "#2563EB",
};

export default function CreateAccountScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { signUpWithEmail, createTrainer, checkTrainerNameAvailable, currentUser } = useAuth();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [trainerName, setTrainerName] = useState("");
  const [profilePhotoUri, setProfilePhotoUri] = useState<string | null>(null);
  const [signedUpUid, setSignedUpUid] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [nameAvailable, setNameAvailable] = useState<boolean | null>(null);
  const [nameCheckTimer, setNameCheckTimer] = useState<ReturnType<typeof setTimeout> | null>(null);

  const strength = getPasswordStrength(password);
  const passwordsMatch = password === confirmPassword && confirmPassword.length > 0;
  const canContinueStep1 =
    email.trim() &&
    password.length >= 8 &&
    passwordsMatch;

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

  const handleStep1 = async () => {
    setAuthError(null);
    if (!canContinueStep1) return;
    setLoading(true);
    try {
      const uid = await signUpWithEmail(email.trim(), password);
      setSignedUpUid(uid);
      setStep(2);
    } catch (err: any) {
      setAuthError(
        err?.code === "auth/email-already-in-use"
          ? "This email is already registered."
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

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
      if (msg.includes("ExponentImagePicker") || msg.includes("native module")) {
        Alert.alert(
          "Rebuild required",
          "The image picker needs a fresh build. Run: npx expo prebuild --clean && npx expo run:ios"
        );
      } else {
        Alert.alert("Error", msg || "Failed to open photo library.");
      }
    }
  }, []);

  const handleStep2 = async () => {
    setAuthError(null);
    if (!trainerName.trim() || trainerName.length < 2 || nameAvailable === false) return;
    setLoading(true);
    try {
      const uid = currentUser?.uid ?? signedUpUid;
      if (!uid) throw new Error("Not signed in");
      let avatarUrl: string | undefined;
      if (profilePhotoUri) {
        avatarUrl = await uploadProfilePhoto(uid, profilePhotoUri);
      }
      await createTrainer({
        trainerName: trainerName.trim(),
        ...(avatarUrl ? { avatarUrl } : {}),
        uid,
      });
      router.replace("/(app)");
    } catch (err: any) {
      if (__DEV__) {
        console.warn("[createTrainer] Error:", err?.code ?? err?.message ?? err);
      }
      setAuthError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const strengthWidth = useSharedValue(0);
  useEffect(() => {
    const pct =
      strength === "weak"
        ? 0.25
        : strength === "fair"
          ? 0.5
          : strength === "strong"
            ? 0.75
            : 1;
    strengthWidth.value = withSpring(pct, { damping: 15, stiffness: 100 });
  }, [strength]);

  const strengthBarStyle = useAnimatedStyle(() => ({
    width: `${strengthWidth.value * 100}%`,
  }));

  const isWeb = Platform.OS === "web";

  return (
    <View style={{ flex: 1, backgroundColor: "#0B1A33", paddingTop: insets.top }}>
      <AuthBackground />
      {isWeb && (
        <Pressable
          onPress={() => router.replace("/")}
          style={{
            position: "absolute",
            top: insets.top + 16,
            left: 24,
            zIndex: 10,
          }}
          hitSlop={8}
        >
          <Text
            style={{
              fontFamily: "DMSans_400Regular",
              fontSize: 14,
              color: "#8A9DB8",
            }}
          >
            ← Back to home
          </Text>
        </Pressable>
      )}
      <AuthFormCard>
        {/* Step indicator */}
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 24 }}>
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: step === 1 ? "#2563EB" : "#112652",
            }}
          />
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: step === 2 ? "#2563EB" : "#112652",
            }}
          />
        </View>

        {step === 1 && (
          <Animated.View
            key="step1"
            entering={FadeIn.duration(300)}
            exiting={SlideOutLeft.duration(300)}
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
              CREATE YOUR ACCOUNT
            </Text>
            <Text
              style={{
                fontFamily: "Exo2_700Bold",
                fontSize: 22,
                color: "#F5F9FF",
                marginBottom: 24,
              }}
            >
              Join the circuit.
            </Text>

            <AuthFormField
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="trainer@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <AuthFormField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry
            />
            <View style={{ marginBottom: 16 }}>
              <View
                style={{
                  height: 6,
                  backgroundColor: "#112652",
                  borderRadius: 999,
                  overflow: "hidden",
                }}
              >
                <Animated.View
                  style={[
                    {
                      height: "100%",
                      backgroundColor: STRENGTH_COLORS[strength],
                      borderRadius: 999,
                    },
                    strengthBarStyle,
                  ]}
                />
              </View>
              <Text
                style={{
                  fontFamily: "DMSans_400Regular",
                  fontSize: 12,
                  color: "#EFF4F8",
                  marginTop: 6,
                }}
              >
                {strength === "weak" && "Weak password"}
                {strength === "fair" && "Fair password"}
                {strength === "strong" && "Strong password"}
                {strength === "very-strong" && "Very strong password"}
              </Text>
            </View>
            <AuthFormField
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="••••••••"
              secureTextEntry
              error={
                confirmPassword && !passwordsMatch
                  ? "Passwords must match"
                  : undefined
              }
            />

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
              variant="primary"
              fullWidth
              onPress={handleStep1}
              loading={loading}
              disabled={!canContinueStep1}
            >
              Continue →
            </Button>

            <Pressable
              onPress={() => router.back()}
              style={{ marginTop: 24, alignSelf: "center" }}
              hitSlop={8}
            >
              <Text
                style={{
                  fontFamily: "DMSans_400Regular",
                  fontSize: 14,
                  color: "#5BA8DB",
                }}
              >
                ← Back to sign in
              </Text>
            </Pressable>
          </Animated.View>
        )}

        {step === 2 && (
          <Animated.View
            key="step2"
            entering={SlideInRight.duration(300)}
            exiting={SlideOutLeft.duration(300)}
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
              CHOOSE YOUR NAME
            </Text>
            <Text
              style={{
                fontFamily: "Exo2_700Bold",
                fontSize: 22,
                color: "#F5F9FF",
                marginBottom: 24,
              }}
            >
              How rivals will know you.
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
              onPress={handleStep2}
              loading={loading}
              disabled={
                !trainerName.trim() ||
                trainerName.length < 2 ||
                nameAvailable === false
              }
            >
              Start Your Journey
            </Button>

            <Pressable
              onPress={() => router.back()}
              style={{ marginTop: 24, alignSelf: "center" }}
              hitSlop={8}
            >
              <Text
                style={{
                  fontFamily: "DMSans_400Regular",
                  fontSize: 14,
                  color: "#5BA8DB",
                }}
              >
                ← Back to sign in
              </Text>
            </Pressable>
          </Animated.View>
        )}
      </AuthFormCard>
    </View>
  );
}

