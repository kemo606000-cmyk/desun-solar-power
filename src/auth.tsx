import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabaseClient";
import {
  initializePushNotifications,
  registerDeviceToken,
} from "./pushNotifications";

type AuthState = { session: Session | null; loading: boolean; configured: boolean };
const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(Boolean(supabase));
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);
useEffect(() => {
  if (!session || !supabase) return;

  const client = supabase;

  initializePushNotifications(async (token) => {
    const { data, error } = await client.auth.getSession();

    if (error || !data.session) return;

    await registerDeviceToken(
      token,
      data.session.access_token
    );
  }).catch((error) => {
    console.error("DESUN push setup failed", error);
  });
}, [session?.user.id]);

  return <AuthContext.Provider value={{ session, loading, configured: Boolean(supabase) }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const state = useContext(AuthContext);
  if (!state) throw new Error("useAuth must be used inside AuthProvider");
  return state;
}
