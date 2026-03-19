import { useEffect, type ReactNode } from "react";
import { useRouter, usePathname } from "expo-router";
import { useAuth } from "../context/AuthContext";
import { SplashScreen } from "./SplashScreen";

interface AuthGuardProps {
  children: ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { currentUser, trainerProfile, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    if (!currentUser) {
      // Redirect to public landing page when signed out (skip if already at root)
      if (pathname !== "/") {
        router.replace("/");
      }
      return;
    }

    if (!trainerProfile) {
      if (!pathname.startsWith("/(auth)/onboarding")) {
        router.replace("/(auth)/onboarding");
      }
    }
  }, [currentUser, trainerProfile, loading, router, pathname]);

  if (loading) {
    return <SplashScreen />;
  }

  if (!currentUser || !trainerProfile) {
    return <SplashScreen />;
  }

  return <>{children}</>;
}
