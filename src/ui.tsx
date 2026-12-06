import { useI18n } from "./i18n";
import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { IconAlert, IconCheck, IconChevronLeft, IconChevronRight, IconOffline, IconX } from "./icons";
import { useNav, type Route } from "./nav";

/* ---------------- Toast ---------------- */

type Toast = { id: number; text: string };
const ToastCtx = createContext<(text: string) => void>(() => {});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);

  const push = useCallback((text: string) => {
    const id = ++idRef.current;
    setToasts((t) => [...t, { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toast-wrap" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            <IconCheck size={16} />
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);

/* ---------------- Sheet ---------------- */

export function Sheet({
  open, onClose, title, sub, children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  sub?: string;
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    if (!open || !dialog.current) return;
    const node = dialog.current;
    const trigger = document.activeElement as HTMLElement | null;
    node.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      node.close();
      document.body.style.overflow = overflow;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [open]);
  if (!open) return null;
  return <dialog ref={dialog} className="sheet glass-sheet" aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
    }}>
    <div className="sheet-heading"><h2 className="sheet-title" id={titleId}>{title}</h2>
      <button type="button" className="iconbtn sheet-close" onClick={onClose} aria-label={t("Close")}><IconX size={18}/></button>
    </div>
    {sub && <p className="sheet-sub">{sub}</p>}
    {children}
  </dialog>;
}

/* ---------------- Section header ---------------- */

export function SectionHead({
  title, action, onAction,
}: { title: string; action?: string; onAction?: () => void }) {
  return (
    <div className="section-head">
      <h2 className="t-h2">{title}</h2>
      {action && (
        <button className="link" onClick={onAction}>
          {action}
        </button>
      )}
    </div>
  );
}

/* ---------------- Rows ---------------- */

export function RowItem({
  icon, title, sub, onClick, right, danger,
}: {
  icon?: React.ReactNode;
  title: string;
  sub?: string;
  onClick?: () => void;
  right?: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <button className="row-item" onClick={onClick}>
      {icon && <span className="row-icon" style={danger ? { background: "var(--danger-bg)", color: "var(--danger)" } : undefined}>{icon}</span>}
      <span className="row-main">
        <span className="row-title" style={danger ? { color: "var(--danger)" } : undefined}>{title}</span>
        {sub && <span className="row-sub">{sub}</span>}
      </span>
      {right ?? <IconChevronRight size={17} className="chev" />}
    </button>
  );
}

/* ---------------- States ---------------- */

export function EmptyState({
  icon, title, sub, actionLabel, onAction,
}: {
  icon: React.ReactNode;
  title: string;
  sub: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="state-block fade-in">
      <div className="state-ic">{icon}</div>
      <div className="state-title">{title}</div>
      <div className="state-sub">{sub}</div>
      {actionLabel && (
        <button className="btn btn-outline" onClick={onAction}>{actionLabel}</button>
      )}
    </div>
  );
}

export function ErrorState({
  title, sub, onRetry,
}: { title: string; sub: string; onRetry: () => void }) {
  const { t } = useI18n();
  return (
    <div className="state-block fade-in">
      <div className="state-ic" style={{ background: "var(--danger-bg)", color: "var(--danger)" }}>
        <IconOffline size={24} />
      </div>
      <div className="state-title">{title}</div>
      <div className="state-sub">{sub}</div>
      <button className="btn btn-primary" onClick={onRetry}>{t("Try again")}</button>
    </div>
  );
}

/* ---------------- Skeletons ---------------- */

export function Skel({ w, h, r = 8, style }: { w?: number | string; h: number; r?: number; style?: React.CSSProperties }) {
  return <div className="sk" style={{ width: w ?? "100%", height: h, borderRadius: r, ...style }} />;
}

export function HomeSkeleton() {
  return (
    <div style={{ padding: "20px 16px 0" }}>
      <Skel h={26} w="55%" />
      <div style={{ height: 12 }} />
      <Skel h={16} w="80%" />
      <div style={{ height: 22 }} />
      <div style={{ display: "flex", gap: 10 }}>
        <Skel h={50} style={{ flex: 1 }} r={10} />
        <Skel h={50} style={{ flex: 1 }} r={10} />
      </div>
      <div style={{ height: 28 }} />
      <Skel h={150} r={14} />
      <div style={{ height: 28 }} />
      <Skel h={110} r={14} />
    </div>
  );
}

/* ---------------- Pull to refresh ---------------- */

export function PullToRefresh({
  onRefresh, children,
}: { onRefresh: () => Promise<void>; children: React.ReactNode }) {
  const [pull, setPull] = useState(0);
  const [busy, setBusy] = useState(false);
  const startY = useRef<number | null>(null);

  const onTouchStart = (e: React.TouchEvent) => {
    if (window.scrollY <= 0) startY.current = e.touches[0].clientY;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (startY.current == null || busy) return;
    const dy = e.touches[0].clientY - startY.current;
    if (dy > 0 && window.scrollY <= 0) setPull(Math.min(70, dy * 0.45));
  };
  const onTouchEnd = async () => {
    if (pull > 42 && !busy) {
      setBusy(true);
      setPull(44);
      try { await onRefresh(); } finally {
        setBusy(false);
        setPull(0);
      }
    } else setPull(0);
    startY.current = null;
  };

  return (
    <div onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
      <div
        className={`ptr-indicator${pull > 8 || busy ? " visible" : ""}`}
        style={{ height: busy ? 44 : pull }}
      >
        {pull > 8 || busy ? <div className="ptr-spinner" /> : null}
      </div>
      {children}
    </div>
  );
}

/* ---------------- Confirm dialog ---------------- */

export function ConfirmDialog({
  open, title, body, confirmLabel = "Confirm", onConfirm, onCancel,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { t } = useI18n();
  return <Sheet open={open} title={title} onClose={onCancel}>
    <p className="t-body">{body}</p>
    <div className="flex gap-2 mt-5">
      <button className="btn btn-outline" onClick={onCancel}>{t("Cancel")}</button>
      <button className="btn btn-primary" onClick={onConfirm}>{t(confirmLabel)}</button>
    </div>
  </Sheet>;
}

/* ---------------- Sub-screen wrapper ---------------- */

export function SubScreen({
  title, sub, children, right,
}: { title: string; sub?: string; children: React.ReactNode; right?: React.ReactNode }) {
  const nav = useNav();
  const { t } = useI18n();
  useEffect(() => {
    document.title = `${title} — DESUN Solar Power Egypt`;
  }, [title]);
  return (
    <div className="screen screen--sub screen-enter">
      <header className={`appbar${typeof window !== "undefined" && window.scrollY > 6 ? " scrolled" : ""}`}>
        <button className="backbtn" onClick={nav.back} aria-label={t("Back")}>
          <IconChevronLeft size={22} />
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1 className="appbar-title" style={{ margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {title}
          </h1>
          {sub && <div className="appbar-sub">{sub}</div>}
        </div>
        {right}
      </header>
      {children}
    </div>
  );
}

/* ---------------- Route helpers ---------------- */

export function go(nav: ReturnType<typeof useNav>, r: Route) {
  nav.navigate(r);
}

export { IconX };

