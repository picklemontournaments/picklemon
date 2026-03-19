import {
  useFonts as useExpoFonts,
  DMSans_400Regular,
  DMSans_500Medium,
} from "@expo-google-fonts/dm-sans";
import {
  Exo2_400Regular,
  Exo2_600SemiBold,
  Exo2_700Bold,
  Exo2_900Black,
} from "@expo-google-fonts/exo-2";

export function useFonts() {
  const [fontsLoaded, fontError] = useExpoFonts({
    Exo2_400Regular,
    Exo2_600SemiBold,
    Exo2_700Bold,
    Exo2_900Black,
    DMSans_400Regular,
    DMSans_500Medium,
  });

  return { fontsLoaded, fontError };
}
