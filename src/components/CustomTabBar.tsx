import React from "react";
import { View, Text, Pressable, Platform } from "react-native";
import { Link, usePathname } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Home,
  Trophy,
  Award,
  User,
  type LucideIcon,
} from "lucide-react-native";
import { useAuth } from "../context/AuthContext";
import { PicklemonLogo } from "./PicklemonLogo";
import { RankPill } from "./ui/RankPill";
import { XpProgressBar } from "./ui/XpProgressBar";

const TAB_CONFIG: { name: string; href: string; icon: LucideIcon; label: string }[] = [
  { name: "home", href: "/(app)/home", icon: Home, label: "Home" },
  { name: "tournaments", href: "/(app)/tournaments", icon: Trophy, label: "Tournaments" },
  { name: "badges", href: "/(app)/badges", icon: Award, label: "Badges" },
  { name: "profile", href: "/(app)/profile", icon: User, label: "Profile" },
];

function TabItem({
  href,
  icon: Icon,
  label,
  isActive,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  isActive: boolean;
}) {
  const color = isActive ? "#5BA8DB" : "#8A9DB8";

  return (
    <Link href={href as any} asChild>
      <Pressable
        style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 12,
        backgroundColor: isActive ? "rgba(91, 168, 219, 0.15)" : "transparent",
        }}
      >
        <Icon size={22} color={color} />
        <Text
          style={{
            color,
            fontFamily: "Exo2_700Bold",
            fontSize: 14,
          }}
        >
          {label}
        </Text>
      </Pressable>
    </Link>
  );
}

interface CustomTabBarProps {
  state?: { routes: { name: string }[]; index: number };
  descriptors?: Record<string, unknown>;
  navigation?: unknown;
}

export function CustomTabBar(props?: CustomTabBarProps) {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { trainerProfile } = useAuth();

  const isWeb = Platform.OS === "web";

  // On native, use tab bar state for reliable active detection (usePathname can be wrong)
  const activeRouteName = props?.state?.routes?.[props.state.index]?.name;

  const getIsActive = (tab: (typeof TAB_CONFIG)[0]) => {
    if (isWeb) {
      return (
        pathname === tab.href ||
        pathname.startsWith(tab.href + "/") ||
        (tab.name === "home" && (pathname === "/(app)/home" || pathname === "/(app)/home/"))
      );
    }
    // Native: match by route name (index redirects to home, so treat as home)
    return (
      activeRouteName === tab.name ||
      (tab.name === "home" && activeRouteName === "index") ||
      (tab.name === "tournaments" && (activeRouteName === "tournaments/index" || activeRouteName?.startsWith?.("tournaments/")))
    );
  };

  if (isWeb) {
    return (
      <View
        className="w-[240px] bg-midnight border-r border-ocean/20 flex-col"
        style={{ paddingBottom: insets.bottom }}
      >
        <View className="p-4 border-b border-ocean/20">
          <PicklemonLogo color="#F5F9FF" width={160} height={32} />
        </View>
        <View className="flex-1 py-4">
          {TAB_CONFIG.map((tab) => {
            const isActive = getIsActive(tab);
            return (
              <View key={tab.name} className="px-2">
                <TabItem
                  href={tab.href}
                  icon={tab.icon}
                  label={tab.label}
                  isActive={!!isActive}
                />
              </View>
            );
          })}
        </View>
        {trainerProfile && (
          <View className="p-4 border-t border-ocean/20">
            <Text
              className="text-pm-white font-display font-bold mb-2"
              numberOfLines={1}
              style={{ fontFamily: "Exo2_700Bold" }}
            >
              {trainerProfile.trainerName}
            </Text>
            <RankPill rank={trainerProfile.rank} />
            <View style={{ marginTop: 8 }}>
              <XpProgressBar
                currentXP={trainerProfile.xp}
                maxXP={Math.max(trainerProfile.xp + 1, 100)}
                label={`${trainerProfile.totalXP} XP`}
              />
            </View>
          </View>
        )}
      </View>
    );
  }

  return (
    <View
      className="flex-row bg-midnight border-t border-ocean/20 justify-around items-center"
      style={{ paddingBottom: insets.bottom + 8, paddingTop: 8 }}
    >
      {TAB_CONFIG.map((tab) => {
        const isActive = getIsActive(tab);
        const color = isActive ? "#5BA8DB" : "#8A9DB8";
        const Icon = tab.icon;

        return (
          <Link key={tab.name} href={tab.href as any} asChild>
            <Pressable
              style={{
              flex: 1,
              alignItems: "center",
              gap: 4,
              paddingVertical: 8,
              paddingHorizontal: 4,
              borderRadius: 12,
                backgroundColor: isActive ? "rgba(91, 168, 219, 0.15)" : "transparent",
              }}
            >
              <Icon size={24} color={color} />
              <Text
                style={{
                  color,
                  fontFamily: "Exo2_700Bold",
                  fontSize: 10,
                  letterSpacing: 0.5,
                }}
              >
                {tab.label}
              </Text>
            </Pressable>
          </Link>
        );
      })}
    </View>
  );
}
