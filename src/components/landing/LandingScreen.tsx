import React from "react";
import { View, Text, Pressable, Platform, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PicklemonLogo } from "../PicklemonLogo";
import { AuthBackground } from "../auth/AuthBackground";
import { Button } from "../ui";

export function LandingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isWeb = Platform.OS === "web";

  const isWide = isWeb && width >= 900;

  return (
    <View style={{ flex: 1, backgroundColor: "#0B1A33", paddingTop: insets.top }}>
      <AuthBackground />

      <View
        style={{
          flex: 1,
          flexDirection: isWide ? "row" : "column",
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 24,
          paddingVertical: 48,
          maxWidth: isWide ? 1000 : undefined,
          alignSelf: "center",
          width: "100%",
        }}
      >
        {/* Hero / branding section */}
        <Animated.View
          entering={FadeIn.duration(400)}
          style={{
            flex: isWide ? 1 : undefined,
            alignItems: "center",
            marginBottom: isWide ? 0 : 48,
          }}
        >
          <PicklemonLogo color="#F5F9FF" width={isWide ? 280 : 220} height={isWide ? 70 : 55} />
          <Text
            style={{
              fontFamily: "Exo2_700Bold",
              fontSize: isWide ? 20 : 16,
              color: "#5BA8DB",
              textTransform: "uppercase",
              letterSpacing: 3,
              marginTop: 24,
              textAlign: "center",
            }}
          >
            PICKLEBALL TOURNAMENTS
          </Text>
          <Text
            style={{
              fontFamily: "DMSans_400Regular",
              fontSize: isWide ? 18 : 15,
              color: "#8A9DB8",
              marginTop: 12,
              textAlign: "center",
              lineHeight: 26,
              maxWidth: 360,
            }}
          >
            Compete, rank up, and track your journey as a pickleball trainer.
          </Text>
        </Animated.View>

        {/* CTA card */}
        <Animated.View
          entering={FadeInDown.duration(400).delay(150)}
          style={{
            backgroundColor: "#060F1E",
            borderRadius: 24,
            padding: 40,
            width: "100%",
            maxWidth: 420,
            ...(isWeb && {
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.3,
              shadowRadius: 24,
              elevation: 12,
            }),
          }}
        >
          <Text
            style={{
              fontFamily: "Exo2_700Bold",
              fontSize: 22,
              color: "#F5F9FF",
              marginBottom: 8,
            }}
          >
            Get started
          </Text>
          <Text
            style={{
              fontFamily: "DMSans_400Regular",
              fontSize: 15,
              color: "#8A9DB8",
              marginBottom: 28,
            }}
          >
            Sign in or create an account to join tournaments and track your rank.
          </Text>

          <Button
            variant="primary"
            fullWidth
            onPress={() => router.push("/(auth)/login")}
          >
            Sign In
          </Button>

          <Pressable
            onPress={() => router.push("/(auth)/create-account")}
            style={{
              marginTop: 16,
              paddingVertical: 14,
              alignItems: "center",
              borderRadius: 12,
              borderWidth: 1,
              borderColor: "rgba(91, 168, 219, 0.4)",
            }}
          >
            <Text
              style={{
                fontFamily: "DMSans_500Medium",
                fontSize: 16,
                color: "#5BA8DB",
              }}
            >
              Create account
            </Text>
          </Pressable>
        </Animated.View>
      </View>
    </View>
  );
}
