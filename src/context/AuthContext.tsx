import {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  useCallback,
  type ReactNode,
} from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  signInWithCredential,
  sendPasswordResetEmail,
  type User as FirebaseUser,
} from "firebase/auth";
import {
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  updateDoc,
  addDoc,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp,
  Timestamp,
  deleteDoc,
  deleteField,
} from "firebase/firestore";
import { Platform } from "react-native";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import { auth, db } from "../lib/firebase";
import type { Trainer } from "../types";
import type { TournamentType, TournamentStatus, Bracket } from "../types";

WebBrowser.maybeCompleteAuthSession();

interface AuthContextValue {
  currentUser: FirebaseUser | null;
  trainerProfile: Trainer | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<string>;
  sendPasswordResetEmail: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  createTrainer: (data: {
    trainerName: string;
    avatarUrl?: string;
    uid?: string;
  }) => Promise<void>;
  checkTrainerNameAvailable: (name: string, excludeUid?: string) => Promise<boolean>;
  updateProfile: (data: { bio?: string; location?: string; avatarIndex?: number; avatarUrl?: string | null; avatarBgColor?: string; trainerSpriteUrls?: Record<string, string>; trainerName?: string }) => Promise<void>;
  createTournament: (data: {
    name: string;
    type: TournamentType;
    startDate: Date;
    endDate: Date;
    location: string;
    address?: string;
    city?: string;
    state?: string;
    prizeDescription?: string;
    featured?: boolean;
    brackets?: Bracket[];
    posterUrl?: string;
    showPosterOnFeatured?: boolean;
  }) => Promise<void>;
  updateTournament: (
    tournamentId: string,
    data: {
      name: string;
      type: TournamentType;
      startDate: Date;
      endDate: Date;
      location: string;
      address?: string;
      city?: string;
      state?: string;
      prizeDescription?: string;
      featured?: boolean;
      brackets?: (Bracket & { id?: string })[];
      posterUrl?: string;
      showPosterOnFeatured?: boolean;
    }
  ) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Google OAuth client IDs (from Firebase/Google Cloud config)
const GOOGLE_CLIENT_IDS = {
  ios: "405457443071-tleo9gr9e16cqk13dk8crtb1v7hs6f0l.apps.googleusercontent.com",
  android:
    "405457443071-uv9in7000kd346t167cok389qh58ju5v.apps.googleusercontent.com",
  web: "405457443071-akqve8qi1unkovl1e78ssc1kf9vd0lng.apps.googleusercontent.com",
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [trainerProfile, setTrainerProfile] = useState<Trainer | null>(null);
  const [loading, setLoading] = useState(true);

  const [googleRequest, googleResponse, googlePromptAsync] = Google.useAuthRequest(
    {
      iosClientId: GOOGLE_CLIENT_IDS.ios,
      androidClientId: GOOGLE_CLIENT_IDS.android,
      webClientId: GOOGLE_CLIENT_IDS.web,
      scopes: ["profile", "email"],
    }
  );

  useEffect(() => {
    if (googleResponse?.type === "success") {
      const { id_token } = googleResponse.params;
      if (id_token) {
        const credential = GoogleAuthProvider.credential(id_token);
        signInWithCredential(auth, credential).catch(() => {});
      }
    }
  }, [googleResponse]);

  useEffect(() => {
    let unsubTrainer: (() => void) | null = null;

    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) {
        unsubTrainer?.();
        unsubTrainer = null;
        // Defer state updates to avoid "Maximum update depth exceeded" when
        // sign-out triggers navigation + re-renders in quick succession
        queueMicrotask(() => {
          setCurrentUser(null);
          setTrainerProfile(null);
          setLoading(false);
        });
        return;
      }
      setCurrentUser(user);
      const trainerRef = doc(db, "trainers", user.uid);
      unsubTrainer = onSnapshot(
        trainerRef,
        { includeMetadataChanges: false },
        (snap) => {
          if (snap.exists()) {
            const data = snap.data();
            setTrainerProfile((prev) => {
              const next = { id: snap.id, ...data } as Trainer;
              if (prev && prev.id === next.id && JSON.stringify(prev) === JSON.stringify(next)) {
                return prev;
              }
              return next;
            });
          } else {
            setTrainerProfile(null);
          }
          setLoading(false);
        },
        () => {
          setTrainerProfile(null);
          setLoading(false);
        }
      );
    });

    return () => {
      unsub();
      unsubTrainer?.();
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (Platform.OS === "web") {
      await signInWithPopup(auth, new GoogleAuthProvider());
      return;
    }
    await googlePromptAsync();
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  }, []);

  const signUpWithEmail = useCallback(
    async (email: string, password: string) => {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      return cred.user.uid;
    },
    []
  );

  const sendPasswordResetEmailFn = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
  }, []);

  const createTrainer = useCallback(async (data: {
    trainerName: string;
    avatarUrl?: string;
    uid?: string;
  }) => {
    const uid = data.uid ?? auth.currentUser?.uid;
    if (!uid) throw new Error("Not authenticated");

    const trainerData = {
      uid,
      trainerName: data.trainerName,
      avatarIndex: 0,
      ...(data.avatarUrl && { avatarUrl: data.avatarUrl }),
      rank: "PickléKid",
      xp: 0,
      totalXP: 0,
      wins: 0,
      losses: 0,
      badgesEarned: [],
      joinedAt: serverTimestamp(),
      admin: false,
    };

    await setDoc(doc(db, "trainers", uid), trainerData);
  }, []);

  const checkTrainerNameAvailable = useCallback(async (name: string, excludeUid?: string): Promise<boolean> => {
    if (!name.trim()) return false;
    const q = query(
      collection(db, "trainers"),
      where("trainerName", "==", name.trim())
    );
    const snap = await getDocs(q);
    const takenByOther = snap.docs.some((d) => d.id !== excludeUid);
    return !takenByOther;
  }, []);

  const updateProfile = useCallback(async (data: {
    bio?: string;
    location?: string;
    avatarIndex?: number;
    avatarUrl?: string | null;
    avatarBgColor?: string;
    trainerSpriteUrls?: Record<string, string>;
    trainerName?: string;
  }) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error("Not authenticated");
    const clean: Record<string, unknown> = {};
    if (data.bio !== undefined) clean.bio = data.bio;
    if (data.location !== undefined) clean.location = data.location;
    if (data.avatarIndex !== undefined) clean.avatarIndex = data.avatarIndex;
    if (data.avatarUrl === null) clean.avatarUrl = deleteField();
    else if (data.avatarUrl !== undefined) clean.avatarUrl = data.avatarUrl;
    if (data.avatarBgColor !== undefined) clean.avatarBgColor = data.avatarBgColor;
    if (data.trainerSpriteUrls !== undefined) clean.trainerSpriteUrls = data.trainerSpriteUrls;
    if (data.trainerName !== undefined && data.trainerName.trim()) clean.trainerName = data.trainerName.trim();
    await updateDoc(doc(db, "trainers", uid), clean);
  }, []);

  const createTournament = useCallback(
    async (data: {
      name: string;
      type: TournamentType;
      startDate: Date;
      endDate: Date;
      location: string;
      address?: string;
      city?: string;
      state?: string;
      prizeDescription?: string;
      featured?: boolean;
      brackets?: Bracket[];
      posterUrl?: string;
      showPosterOnFeatured?: boolean;
    }) => {
      const uid = auth.currentUser?.uid;
      if (!uid) throw new Error("Not authenticated");
      const trainerSnap = await getDoc(doc(db, "trainers", uid));
      const trainer = trainerSnap.data();
      if (!trainer?.admin) throw new Error("Admin access required");

      const tournamentData: Record<string, unknown> = {
        name: data.name.trim(),
        type: data.type,
        startDate: Timestamp.fromDate(data.startDate),
        endDate: Timestamp.fromDate(data.endDate),
        location: data.location.trim(),
        registeredTrainers: [] as string[],
        prizeDescription: data.prizeDescription?.trim() || null,
        featured: data.featured ?? false,
        createdBy: uid,
      };
      if (data.address?.trim()) tournamentData.address = data.address.trim();
      if (data.city?.trim()) tournamentData.city = data.city.trim();
      if (data.state?.trim()) tournamentData.state = data.state.trim();
      if (data.posterUrl) {
        tournamentData.posterUrl = data.posterUrl;
      }
      if (data.showPosterOnFeatured !== undefined) {
        tournamentData.showPosterOnFeatured = data.showPosterOnFeatured;
      } else if (data.posterUrl) {
        tournamentData.showPosterOnFeatured = true;
      }

      const tournamentRef = await addDoc(collection(db, "tournaments"), tournamentData);

      if (data.brackets?.length) {
        const bracketsRef = collection(db, "tournaments", tournamentRef.id, "brackets");
        for (const b of data.brackets) {
          const bracketPayload: Record<string, unknown> = {
            name: b.name.trim(),
            division: b.division,
            format: b.format,
            playerCount: b.playerCount,
            level: b.level,
            bracketFormat: b.bracketFormat,
            cost: b.cost,
          };
          if (b.date)
            bracketPayload.date =
              b.date instanceof Date ? Timestamp.fromDate(b.date) : b.date;
          if (b.startTime) bracketPayload.startTime = b.startTime;
          if (b.prizes?.length) bracketPayload.prizes = b.prizes;
          await addDoc(bracketsRef, bracketPayload);
        }
      }
    },
    []
  );

  const updateTournament = useCallback(
    async (
      tournamentId: string,
      data: {
        name: string;
        type: TournamentType;
        startDate: Date;
        endDate: Date;
        location: string;
        address?: string;
        city?: string;
        state?: string;
        prizeDescription?: string;
        featured?: boolean;
        brackets?: (Bracket & { id?: string })[];
        posterUrl?: string;
        showPosterOnFeatured?: boolean;
      }
    ) => {
      const uid = auth.currentUser?.uid;
      if (!uid) throw new Error("Not authenticated");
      const trainerSnap = await getDoc(doc(db, "trainers", uid));
      const trainer = trainerSnap.data();
      if (!trainer?.admin) throw new Error("Admin access required");

      const tournamentRef = doc(db, "tournaments", tournamentId);
      const updates: Record<string, unknown> = {
        name: data.name.trim(),
        type: data.type,
        startDate: Timestamp.fromDate(data.startDate),
        endDate: Timestamp.fromDate(data.endDate),
        location: data.location.trim(),
        prizeDescription: data.prizeDescription?.trim() || null,
        featured: data.featured ?? false,
      };
      if (data.address !== undefined) updates.address = data.address?.trim() || null;
      if (data.city !== undefined) updates.city = data.city?.trim() || null;
      if (data.state !== undefined) updates.state = data.state?.trim() || null;
      if (data.posterUrl !== undefined) {
        updates.posterUrl = data.posterUrl;
      }
      if (data.showPosterOnFeatured !== undefined) {
        updates.showPosterOnFeatured = data.showPosterOnFeatured;
      }
      await updateDoc(tournamentRef, updates);

      const bracketsRef = collection(db, "tournaments", tournamentId, "brackets");
      const existingSnap = await getDocs(bracketsRef);
      const existingIds = new Set(existingSnap.docs.map((d) => d.id));
      const keptIds = new Set<string>();

      for (const b of data.brackets ?? []) {
        const payload: Record<string, unknown> = {
          name: b.name.trim(),
          division: b.division,
          format: b.format,
          playerCount: b.playerCount,
          level: b.level,
          bracketFormat: b.bracketFormat,
          cost: b.cost,
        };
        if (b.date)
          payload.date = b.date instanceof Date ? Timestamp.fromDate(b.date) : b.date;
        if (b.startTime) payload.startTime = b.startTime;
        if (b.prizes?.length) payload.prizes = b.prizes;

        if (b.id && existingIds.has(b.id)) {
          const bracketDocRef = doc(db, "tournaments", tournamentId, "brackets", b.id);
          await updateDoc(bracketDocRef, payload);
          keptIds.add(b.id);
        } else {
          await addDoc(bracketsRef, payload);
        }
      }

      for (const id of existingIds) {
        if (!keptIds.has(id)) {
          await deleteDoc(doc(db, "tournaments", tournamentId, "brackets", id));
        }
      }
    },
    []
  );

  const value = useMemo(
    () => ({
      currentUser,
      trainerProfile,
      loading,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      sendPasswordResetEmail: sendPasswordResetEmailFn,
      signOut,
      createTrainer,
      checkTrainerNameAvailable,
      updateProfile,
      createTournament,
      updateTournament,
    }),
    [
      currentUser,
      trainerProfile,
      loading,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      sendPasswordResetEmailFn,
      signOut,
      createTrainer,
      checkTrainerNameAvailable,
      updateProfile,
      createTournament,
      updateTournament,
    ]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
