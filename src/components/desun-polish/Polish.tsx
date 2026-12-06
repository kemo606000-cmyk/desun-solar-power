// UI Moments MIT: see ./UI-MOMENTS-LICENSE.txt. Adapted for DESUN.
import { useEffect, useState, type CSSProperties, type MouseEvent } from "react";
import { useI18n } from "../../i18n";

// Source: gallery/originals/inputs.html, strength-meter. Visual heuristic only.
export function strengthScore(text: string): number {
  if (text.length < 4) return 0;
  const points = (text.length >= 8 ? 2 : 1) + [/[a-z]/, /[A-Z]/, /\d/, /[^\w]/].filter(p => p.test(text)).length - 1;
  return Math.max(1, Math.min(4, points));
}
export function PasswordStrength({ value }: { value: string }) {
  const { t } = useI18n();
  const level = strengthScore(value);
  const labels = ["Password too short", "Weak password", "Fair password", "Good password", "Strong password"];
  return <div className="desun-strength" data-level={level}>
    <div className="desun-strength-bars" aria-hidden="true">{[0,1,2,3].map(i => <i key={i} data-on={i < level ? "true" : undefined}/>)}</div>
    <div className="desun-strength-note" id="desun-strength-note" aria-live="polite"><span>{t("Password strength")}</span><strong>{value ? t(labels[level]) : "—"}</strong></div>
  </div>;
}
export function PasswordEye({ show, onToggle, disabled }: { show: boolean; onToggle: () => void; disabled?: boolean }) {
  const { t } = useI18n();
  function toggle(e: MouseEvent<HTMLButtonElement>) {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      e.currentTarget.querySelectorAll<SVGElement>(".lid").forEach(lid => lid.animate?.([{scale:"1 1"},{scale:"1 .1"},{scale:"1 1"}], {duration:260,easing:"ease-in-out"}));
    }
    onToggle();
  }
  return <button type="button" className="da-text desun-password-eye" disabled={disabled} aria-pressed={show} aria-label={t(show ? "Hide password" : "Show password")} onClick={toggle}>
    <svg viewBox="0 0 20 20" width="22" height="22" aria-hidden="true"><path className="lid" d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10Z"/><circle className="lid" cx="10" cy="10" r="2.4"/><path className="slash" d="M3.5 3.5l13 13"/></svg>
  </button>;
}
// Source: UI Moments Paper Fold, original CSS motion retained.
export function PaperFold({ size = 155, color = "var(--accent)", duration = 2.1, label }: { size?: number; color?: string; duration?: number; label: string }) {
  return <div className="desun-fold-status" role="status" aria-label={label}>
    <span aria-hidden="true" className="um-paper-fold" style={{"--size":size+"px","--color":color,"--period":duration+"s"} as CSSProperties}>
      <span className="leaf leaf-back"/><span className="leaf leaf-middle"/><span className="leaf leaf-front"/>
    </span><span aria-hidden="true">{label}</span>
  </div>;
}
// Once per browser tab session; original DESUN artwork, not AI-redrawn.
export function BrandIntro() {
  const [visible, setVisible] = useState(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !["", "#/", "#/home"].includes(location.hash)) return false;
    try { return sessionStorage.getItem("desun.intro.v3") !== "1"; } catch { return false; }
  });
  const { t, resolvedTheme } = useI18n();
  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => setVisible(false), 380);
    return () => clearTimeout(timer);
  }, [visible]);
  useEffect(() => { if (!visible) { try { sessionStorage.setItem("desun.intro.v3", "1"); } catch {} } }, [visible]);
  if (!visible) return null;
  return <div className="desun-brand-intro" data-theme={resolvedTheme} aria-hidden="true">
    {/* DESUN_OPTIONAL_INTRO_VIDEO */}<div className="desun-intro-light"/><img src={resolvedTheme === "dark" ? "/desun-logo-white.png" : "/desun-logo.png"} alt="" draggable={false}/><span>{t("Clean energy · Stronger Egypt")}</span>
  </div>;
}
