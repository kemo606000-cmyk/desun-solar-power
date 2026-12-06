import type { ReactElement } from "react";

export type MonitorDestination = "Home" | "Solutions" | "Projects" | "Monitor" | "More";
export type MonitorPage = "Overview" | "Analytics" | "Devices" | "Systems" | "Setup" | "Alerts";

export interface MonitorExperienceProps {
  showDock?: boolean;
  accountAction?: import("react").ReactNode;
  initialPage?: MonitorPage;
  onPageChange?: (page: MonitorPage) => void;
  onNavigate?: (destination: MonitorDestination) => void;
}

/** Standalone React monitor UI, with local simulated telemetry. */
export function MonitorExperience(props: MonitorExperienceProps): ReactElement;

export function CustomerMonitorExperience(props: {
  client: import("@supabase/supabase-js").SupabaseClient;
  owner: string;
  initialDeviceId?: string;
  initialPage?: MonitorPage;
  onPageChange?: (page: MonitorPage) => void;
  onDemo: () => void;
  onAccount: () => void;
}): ReactElement;
