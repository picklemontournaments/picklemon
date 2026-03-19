import AsyncStorage from "@react-native-async-storage/async-storage";

const CACHE_PREFIX = "geocode:";
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

interface CachedCoords {
  lat: number;
  lng: number;
  ts: number;
}

/** Geocode an address with cache. Uses Photon (fast) first, falls back to Nominatim. */
export async function geocodeAddress(
  address: string
): Promise<{ lat: number; lng: number } | null> {
  const key = `${CACHE_PREFIX}${address.trim().toLowerCase()}`;
  try {
    const cached = await AsyncStorage.getItem(key);
    if (cached) {
      const { lat, lng, ts }: CachedCoords = JSON.parse(cached);
      if (Date.now() - ts < CACHE_TTL_MS) {
        return { lat, lng };
      }
    }
  } catch {
    // Ignore cache errors
  }

  // Try Photon first (typically faster than Nominatim)
  try {
    const res = await fetch(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(address)}&limit=1`
    );
    const data = await res.json();
    const feat = data?.features?.[0];
    if (feat?.geometry?.coordinates) {
      const [lng, lat] = feat.geometry.coordinates;
      const coords = { lat, lng };
      try {
        await AsyncStorage.setItem(
          key,
          JSON.stringify({ ...coords, ts: Date.now() })
        );
      } catch {
        // Ignore cache write errors
      }
      return coords;
    }
  } catch {
    // Fall through to Nominatim
  }

  // Fallback to Nominatim
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(address)}`,
      { headers: { "User-Agent": "Picklemon/1.0" } }
    );
    const data = await res.json();
    if (data?.[0]) {
      const coords = {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
      };
      try {
        await AsyncStorage.setItem(
          key,
          JSON.stringify({ ...coords, ts: Date.now() })
        );
      } catch {
        // Ignore cache write errors
      }
      return coords;
    }
  } catch {
    // Geocoding failed
  }

  return null;
}
