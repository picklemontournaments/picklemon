import React, { useState } from "react";
import { View, Text, Pressable, Platform, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Svg, Path } from "react-native-svg";
import { useAuth } from "../../src/context/AuthContext";
import { AuthBackground, AuthFormCard, AuthFormField } from "../../src/components/auth";
import { PicklemonLogo } from "../../src/components/PicklemonLogo";
import { Button } from "../../src/components/ui";

function GoogleIcon() {
  return (
    <View style={{ marginRight: 12 }}>
      <Svg width={20} height={20} viewBox="0 0 24 24">
        <Path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
        <Path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
        <Path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
        <Path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
      </Svg>
    </View>
  );
}

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { signInWithEmail, signInWithGoogle } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleSignIn = async () => {
    setAuthError(null);
    if (!email.trim() || !password) {
      setAuthError("Please enter email and password.");
      return;
    }
    setLoading(true);
    try {
      await signInWithEmail(email.trim(), password);
      router.replace("/(app)");
    } catch (err: any) {
      const msg =
        err?.code === "auth/invalid-credential"
          ? "Invalid email or password."
          : "Something went wrong. Please try again.";
      setAuthError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setLoading(true);
    try {
      await signInWithGoogle();
      router.replace("/(app)");
    } catch {
      setAuthError("Google sign-in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const { width } = useWindowDimensions();
  const isWeb = Platform.OS === "web";
  const isWide = isWeb && width >= 900;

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
      <AuthFormCard isWide={isWide}>
        <Animated.View
          entering={FadeIn.duration(300).delay(100)}
          style={{ alignItems: "center" }}
        >
          <PicklemonLogo
            color="#F5F9FF"
            width={isWide ? 220 : 200}
            height={isWide ? 55 : 50}
          />
          <Text
            style={{
              fontFamily: "Exo2_700Bold",
              fontSize: 11,
              color: "#5BA8DB",
              textTransform: "uppercase",
              letterSpacing: 2,
              marginTop: 24,
              marginBottom: 4,
            }}
          >
            WELCOME BACK, TRAINER
          </Text>
          <Text
            style={{
              fontFamily: "Exo2_700Bold",
              fontSize: 26,
              color: "#F5F9FF",
              marginBottom: 24,
            }}
          >
            Sign in
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(200)}>
          <AuthFormField
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="trainer@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <AuthFormField
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            secureTextEntry
          />
          <Pressable
            onPress={() => router.push("/(auth)/forgot-password")}
            style={{ alignSelf: "flex-end", marginBottom: 16 }}
            hitSlop={8}
          >
            <Text
              style={{
                fontFamily: "DMSans_400Regular",
                fontSize: 13,
                color: "#5BA8DB",
              }}
            >
              Forgot password?
            </Text>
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
            variant="primary"
            fullWidth
            onPress={handleSignIn}
            loading={loading}
          >
            Sign In
          </Button>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginVertical: 24,
              gap: 12,
            }}
          >
            <View
              style={{
                flex: 1,
                height: 1,
                backgroundColor: "rgba(17, 38, 82, 0.5)",
              }}
            />
            <Text
              style={{
                fontFamily: "DMSans_400Regular",
                fontSize: 14,
                color: "#8A9DB8",
              }}
            >
              or
            </Text>
            <View
              style={{
                flex: 1,
                height: 1,
                backgroundColor: "rgba(17, 38, 82, 0.5)",
              }}
            />
          </View>

          <Pressable
            onPress={handleGoogleSignIn}
            disabled={loading}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#F5F9FF",
              borderRadius: 12,
              paddingVertical: 14,
              paddingHorizontal: 16,
              opacity: loading ? 0.7 : 1,
            }}
          >
            <GoogleIcon />
            <Text
              style={{
                fontFamily: "DMSans_500Medium",
                fontSize: 16,
                color: "#0B1A33",
              }}
            >
              Continue with Google
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push("/(auth)/create-account")}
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
              New trainer? Create your account →
            </Text>
          </Pressable>
        </Animated.View>
      </AuthFormCard>
    </View>
  );
}
