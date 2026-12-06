import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { NOTIFICATIONS, type AppNotification } from "./data";
import { useAuth } from "./auth";
import { pollWhileVisible } from "./polling";
import { useNav } from "./nav";

const NotificationContext = createContext<{
  items: AppNotification[];
  accountInbox: boolean;
  status: "ready" | "loading" | "error";
  reload: () => void;
  markRead: (ids: string[]) => Promise<boolean>;
  clearDemo: () => void;
} | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { client: supabase, session, loading } = useAuth();
  const owner = session?.user.id;
  const nav = useNav();
  const [demo, setDemo] = useState<AppNotification[]>(NOTIFICATIONS);
  const [state, setState] = useState<{ owner: string; items: AppNotification[]; status: "ready" | "error" }>();
  const [refresh, setRefresh] = useState(0);
  const reload = useCallback(() => setRefresh(n => n + 1), []);
  const navigate = nav.navigate;

  useEffect(() => {
    if (!owner || !supabase) return;
    const client = supabase;
    const stop = pollWhileVisible(async signal => {
      const alerts = await client.from("system_alerts")
        .select("id,inverter_id,title,message,created_at,inverters!inner(solar_plants!inner(owner_id),connection_type)")
        .eq("inverters.solar_plants.owner_id", owner)
        .neq("inverters.connection_type", "demo")
        .order("created_at", { ascending: false }).limit(50).abortSignal(signal);
      if (alerts.error) throw alerts.error;
      const rows = alerts.data ?? [];
      const receipts = rows.length ? await client.from("alert_read_receipts").select("alert_id")
        .eq("user_id", owner).in("alert_id", rows.map(row => row.id)).abortSignal(signal) : { data: [], error: null };
      if (receipts.error) throw receipts.error;
      const seen = new Set(receipts.data?.map(row => row.alert_id));
      const day = new Intl.DateTimeFormat("en", { timeZone: "Africa/Cairo", dateStyle: "short" });
      const today = day.format(new Date());
      if (!signal.aborted) setState({ owner, status: "ready", items: rows.map(row => ({
        id: row.id, kind: "service", title: row.title, body: row.message, time: row.created_at,
        inverterId: row.inverter_id, group: day.format(new Date(row.created_at)) === today ? "Today" : "Earlier",
        unread: !seen.has(row.id),
      })) });
    }, 60000, 15000, () => setState(current => ({ owner, status: "error", items: current?.owner === owner ? current.items : [] })));
    const open = (event: Event) => {
      const id = (event as CustomEvent<string | undefined>).detail;
      navigate(id && /^[a-f0-9-]{36}$/i.test(id)
        ? { name: "monitor-section", section: "alerts", inverterId: id } : { name: "notifications" });
    };
    window.addEventListener("desun:alerts-updated", reload);
    window.addEventListener("desun:alerts-open", open);
    return () => {
      stop();
      window.removeEventListener("desun:alerts-updated", reload);
      window.removeEventListener("desun:alerts-open", open);
    };
  }, [supabase, owner, refresh, reload, navigate]);

  async function markRead(ids: string[]) {
    if (!owner) { setDemo(items => items.map(item => ids.includes(item.id) ? { ...item, unread: false } : item)); return true; }
    if (!supabase || !ids.length) return false;
    const { error } = await supabase.from("alert_read_receipts")
      .upsert(ids.map(alert_id => ({ alert_id, user_id: owner })), { onConflict: "user_id,alert_id", ignoreDuplicates: true });
    if (error) return false;
    setState(current => current?.owner === owner ? { ...current, items: current.items.map(item => ids.includes(item.id) ? { ...item, unread: false } : item) } : current);
    return true;
  }

  const current = owner && state?.owner === owner ? state : undefined;
  return <NotificationContext.Provider value={{
    items: loading ? [] : owner ? current?.items ?? [] : demo,
    accountInbox: Boolean(owner), status: current?.status ?? (owner || loading ? "loading" : "ready"),
    reload, markRead, clearDemo: () => setDemo([]),
  }}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) throw new Error("NotificationProvider is required");
  return context;
}
