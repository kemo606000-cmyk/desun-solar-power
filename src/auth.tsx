import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { loadSupabase, supabaseConfigured } from "./supabaseClient";
import {
  initializePushNotifications,
  registerDeviceToken,
} from "./pushNotifications";

type AuthState = { client: SupabaseClient | null; session: Session | null; loading: boolean; configured: boolean; recovery: boolean; clearRecovery: () => void };
const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [recovery, setRecovery] = useState(false);
  const [loading, setLoading] = useState(supabaseConfigured);
  const [client, setClient] = useState<SupabaseClient | null>(null);
  useEffect(() => {
    let current = true;
    let unsubscribe: (() => void) | undefined;
    void loadSupabase()?.then(connected => {
      if (!current) return;
      const { data } = connected.auth.onAuthStateChange((event, next) => {
        if (event === "PASSWORD_RECOVERY") setRecovery(true);
        if (event === "SIGNED_OUT") setRecovery(false);
        setClient(connected);
        setSession(next);
        setLoading(false);
      });
      unsubscribe = () => data.subscription.unsubscribe();
    }).catch(() => {
      if (current) setLoading(false);
    });
    return () => { current = false; unsubscribe?.(); };
  }, []);

  useEffect(() => {
    if (!session || !client) return;
    initializePushNotifications(async token => {
      const { data, error } = await client.auth.getSession();
      if (!error && data.session) await registerDeviceToken(token, data.session.access_token);
    }).catch(() => console.warn("DESUN push setup failed"));
  }, [client, session?.user.id]);

  return <AuthContext.Provider value={{ client, session, loading, configured: Boolean(client), recovery, clearRecovery: () => setRecovery(false) }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const state = useContext(AuthContext);
  if (!state) throw new Error("useAuth must be used inside AuthProvider");
  return state;
}
