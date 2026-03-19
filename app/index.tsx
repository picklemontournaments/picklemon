import { useEffect } from "react";
import { useRouter, usePathname } from "expo-router";
import { useAuth } from "../src/context/AuthContext";
import { SplashScreen } from "../src/components/SplashScreen";
import { LandingScreen } from "../src/components/landing/LandingScreen";

export default function IndexScreen() {
  const router = useRouter();
  const pathname = usePathname();
  const { currentUser, trainerProfile, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    // Not logged in: show landing page (no redirect)
    if (!currentUser) return;

    if (!trainerProfile) {
      if (!pathname.startsWith("/(auth)/onboarding")) {
        router.replace("/(auth)/onboarding");
      }
      return;
    }

    if (!pathname.startsWith("/(app)")) {
      router.replace("/(app)");
    }
  }, [currentUser, trainerProfile, loading, router, pathname]);

  if (loading) return <SplashScreen />;

  // Public landing page when not logged in
  if (!currentUser) return <LandingScreen />;

  return <SplashScreen />;
}
