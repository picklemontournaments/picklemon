import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../src/context/AuthContext";
import { AuthBackground, AuthFormCard, AuthFormField } from "../../src/components/auth";
import { PicklemonLogo } from "../../src/components/PicklemonLogo";
import { Button } from "../../src/components/ui";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { sendPasswordResetEmail } = useAuth();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleReset = async () => {
    setAuthError(null);
    if (!email.trim()) {
      setAuthError("Please enter your email address.");
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(email.trim());
      setSuccess(true);
    } catch (err: any) {
      const msg =
        err?.code === "auth/user-not-found"
          ? "No account found with this email."
          : err?.code === "auth/invalid-email"
            ? "Please enter a valid email address."
            : "Something went wrong. Please try again.";
      setAuthError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#0B1A33", paddingTop: insets.top }}>
      <AuthBackground />
      <AuthFormCard>
        <Animated.View
          entering={FadeIn.duration(300).delay(100)}
          style={{ alignItems: "center" }}
        >
          <PicklemonLogo color="#F5F9FF" width={200} height={50} />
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
            RESET PASSWORD
          </Text>
          <Text
            style={{
              fontFamily: "Exo2_700Bold",
              fontSize: 22,
              color: "#F5F9FF",
              marginBottom: 8,
            }}
          >
            Forgot your password?
          </Text>
          <Text
            style={{
              fontFamily: "DMSans_400Regular",
              fontSize: 14,
              color: "#8A9DB8",
              textAlign: "center",
              marginBottom: 24,
              paddingHorizontal: 16,
            }}
          >
            Enter your email and we'll send you a link to reset your password.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(200)}>
          {success ? (
            <View
              style={{
                backgroundColor: "rgba(34, 197, 94, 0.2)",
                borderWidth: 1,
                borderColor: "rgba(34, 197, 94, 0.4)",
                borderRadius: 12,
                paddingHorizontal: 16,
                paddingVertical: 16,
                marginBottom: 24,
              }}
            >
              <Text
                style={{
                  fontFamily: "DMSans_500Medium",
                  fontSize: 15,
                  color: "#86efac",
                }}
              >
                Check your email
              </Text>
              <Text
                style={{
                  fontFamily: "DMSans_400Regular",
                  fontSize: 13,
                  color: "#86efac",
                  marginTop: 4,
                }}
              >
                We've sent a password reset link to {email}. Click the link in the email to create a new password.
              </Text>
            </View>
          ) : (
            <>
              <AuthFormField
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="trainer@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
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
                onPress={handleReset}
                loading={loading}
                disabled={!email.trim()}
              >
                Send reset link
              </Button>
            </>
          )}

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
      </AuthFormCard>
    </View>
  );
}
