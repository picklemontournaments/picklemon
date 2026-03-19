import { Platform, View } from "react-native";
import { Tabs } from "expo-router";
import { AuthGuard } from "../../src/components/AuthGuard";
import { CustomTabBar } from "../../src/components/CustomTabBar";

export default function AppLayout() {
  const isWeb = Platform.OS === "web";

  return (
    <AuthGuard>
      <Tabs
        tabBar={(props) => <CustomTabBar {...props} />}
        screenOptions={{
          headerShown: false,
        }}
      >
        <Tabs.Screen name="index" options={{ href: null }} />
        <Tabs.Screen name="home" options={{ title: "Home" }} />
        <Tabs.Screen name="tournaments/index" options={{ title: "Tournaments" }} />
        <Tabs.Screen name="badges" options={{ title: "Badges" }} />
        <Tabs.Screen name="profile" options={{ title: "Profile" }} />
        <Tabs.Screen name="trainer/[id]" options={{ href: null }} />
        <Tabs.Screen name="create-tournament" options={{ href: null }} />
        <Tabs.Screen name="edit-tournament/[id]" options={{ href: null }} />
        <Tabs.Screen name="tournaments/[id]" options={{ href: null }} />
      </Tabs>
    </AuthGuard>
  );
}
