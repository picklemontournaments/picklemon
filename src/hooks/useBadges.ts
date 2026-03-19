import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import type { Badge } from "../types";

/**
 * Fetch badge documents by IDs.
 * Returns a map of badgeId -> Badge for quick lookup.
 */
export function useBadges(badgeIds: string[]) {
  const [badges, setBadges] = useState<Record<string, Badge>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (badgeIds.length === 0) {
      setBadges({});
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const load = async () => {
      const results: Record<string, Badge> = {};
      await Promise.all(
        badgeIds.map(async (id) => {
          if (cancelled) return;
          try {
            const snap = await getDoc(doc(db, "badges", id));
            if (snap.exists()) {
              results[id] = { id: snap.id, ...snap.data() } as Badge;
            }
          } catch {
            // Skip failed fetches
          }
        })
      );
      if (!cancelled) {
        setBadges(results);
      }
      setLoading(false);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [badgeIds.join(",")]);

  return { badges, loading };
}
