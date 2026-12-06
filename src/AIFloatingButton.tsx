import { useI18n } from "./i18n";
import "./ai.css";

export function SolarMark() {
  return (
    <svg viewBox="0 0 32 32" width="26" height="26" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 23.5h24M7 19h18M10 14.5a6 6 0 0 1 12 0M16 3v3M5.8 7.4l2.1 2.1M26.2 7.4l-2.1 2.1" />
      </g>
    </svg>
  );
}

/** Two four-point highlights, matching the approved cyan AI orb reference. */
function AssistantSpark() {
  return <svg viewBox="0 0 32 32" width="30" height="30" fill="currentColor" aria-hidden="true">
    <path d="M13.8 4.1c1.3 6.5 3.2 8.4 9.7 9.7-6.5 1.3-8.4 3.2-9.7 9.7-1.3-6.5-3.2-8.4-9.7-9.7 6.5-1.3 8.4-3.2 9.7-9.7Z"/>
    <path d="M25.3 1.4c.6 3.3 1.5 4.2 4.8 4.8-3.3.6-4.2 1.5-4.8 4.8-.6-3.3-1.5-4.2-4.8-4.8 3.3-.6 4.2-1.5 4.8-4.8Z"/>
  </svg>;
}

export function AIFloatingButton({ onClick, expanded = false }: { onClick: () => void; expanded?: boolean }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="desun-ai-fab"
      aria-haspopup="dialog"
      aria-controls="desun-assistant"
      aria-expanded={expanded}
      aria-label={t("Open DESUN AI")}
      onClick={onClick}
    >
      <span className="ai-spark"><AssistantSpark /></span>
      <bdi className="ai-long-label">DESUN AI</bdi><bdi className="ai-short-label">AI</bdi>
    </button>
  );
}

