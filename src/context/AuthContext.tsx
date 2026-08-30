"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase/client";
import {
  createUserProfile,
  getResearchProfile,
  getUserProfile,
} from "@/lib/firebase/db";
import type { ResearchProfile, UserProfile, UserRole } from "@/lib/types";

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  researchProfile: ResearchProfile | null;
  loading: boolean;
  configured: boolean;
  /**
   * Firestore не отвечает: "forbidden" — не опубликованы правила,
   * "unavailable" — база не создана. Показываем это вместо вечной загрузки.
   */
  dataError: "forbidden" | "unavailable" | null;
  register: (
    name: string,
    email: string,
    password: string,
    role: UserRole,
  ) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [researchProfile, setResearchProfile] = useState<ResearchProfile | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState<"forbidden" | "unavailable" | null>(
    null,
  );

  const loadProfiles = useCallback(async (uid: string) => {
    const [p, rp] = await Promise.all([
      getUserProfile(uid),
      getResearchProfile(uid),
    ]);
    setProfile(p);
    setResearchProfile(rp);
    setDataError(null);
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }
    return onAuthStateChanged(getFirebaseAuth(), async (next) => {
      setUser(next);
      if (next) {
        try {
          await loadProfiles(next.uid);
        } catch (error) {
          console.error("[auth] profile load failed:", error);
          const code =
            typeof error === "object" && error !== null && "code" in error
              ? String((error as { code: unknown }).code)
              : "";
          setDataError(
            code === "permission-denied" ? "forbidden" : "unavailable",
          );
        }
      } else {
        setProfile(null);
        setResearchProfile(null);
        setDataError(null);
      }
      setLoading(false);
    });
  }, [loadProfiles]);

  const refresh = useCallback(async () => {
    if (user) await loadProfiles(user.uid);
  }, [user, loadProfiles]);

  const register = useCallback(
    async (name: string, email: string, password: string, role: UserRole) => {
      const credential = await createUserWithEmailAndPassword(
        getFirebaseAuth(),
        email,
        password,
      );
      await updateProfile(credential.user, { displayName: name });
      const created = await createUserProfile(
        credential.user.uid,
        name,
        email,
        role,
      );
      setProfile(created);
    },
    [],
  );

  const login = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    await sendPasswordResetEmail(getFirebaseAuth(), email);
  }, []);

  const logout = useCallback(async () => {
    await signOut(getFirebaseAuth());
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user,
      profile,
      researchProfile,
      loading,
      configured: isFirebaseConfigured,
      dataError,
      register,
      login,
      resetPassword,
      logout,
      refresh,
    }),
    [
      user,
      profile,
      researchProfile,
      loading,
      dataError,
      register,
      login,
      resetPassword,
      logout,
      refresh,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
