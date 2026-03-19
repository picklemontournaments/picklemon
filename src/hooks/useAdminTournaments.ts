import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../lib/firebase";
import type { Tournament } from "../types";

export type TournamentWithId = Tournament & { id: string };

/**
 * Fetch all tournaments for admin management.
 */
export function useAdminTournaments(adminUid: string | undefined) {
  const [tournaments, setTournaments] = useState<TournamentWithId[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!adminUid) {
      setTournaments([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const load = async () => {
      try {
        const snap = await getDocs(collection(db, "tournaments"));
        const list = snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as TournamentWithId[];
        list.sort((a, b) => {
          const aSec = (a.date as { seconds?: number })?.seconds ?? 0;
          const bSec = (b.date as { seconds?: number })?.seconds ?? 0;
          return bSec - aSec; // newest first for management
        });
        if (!cancelled) setTournaments(list);
      } catch {
        if (!cancelled) setTournaments([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [adminUid]);

  return { tournaments, loading };
}
