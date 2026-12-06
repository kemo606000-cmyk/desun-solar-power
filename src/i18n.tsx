import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from "react";

export type Language = "en" | "ar" | "zh";
export type ThemePreference = "light" | "dark" | "system";
type Palette = "light" | "dark";
type Catalog = Record<string, readonly [string, string]>;
export type Translate = (key: string, values?: Record<string, string | number>) => string;

const modules = import.meta.glob<{ default: Catalog }>("./locales/*.ts", { eager: true });
const catalog: Catalog = Object.assign(Object.create(null), ...Object.values(modules).map(m => m.default));
const languageKey = "desun.language";
const themeKey = "desun.theme";
const preferredDark = "(prefers-color-scheme: dark)";

function read(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function save(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* In-memory preferences still work. */ }
}
function language(): Language {
  const value = read(languageKey);
  const matching = value?.toLowerCase().split(/[-_]/)[0];
  return matching === "ar" || matching === "zh" ? matching : "en";
}
function themePreference(): ThemePreference {
  const value = read(themeKey);
  return value === "light" || value === "dark" ? value : "system";
}

interface Preferences {
  lang: Language;
  setLang: (lang: Language) => void;
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
  resolvedTheme: Palette;
  t: Translate;
}
const Context = createContext<Preferences | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [lang, updateLang] = useState(language);
  const [theme, updateTheme] = useState(themePreference);
  const [systemDark, setSystemDark] = useState(() => matchMedia(preferredDark).matches);
  const resolvedTheme = theme === "system" ? systemDark ? "dark" : "light" : theme;

  useEffect(() => {
    const query = matchMedia(preferredDark);
    const syncMedia = () => setSystemDark(query.matches);
    const syncPreferences = (event: StorageEvent) => {
      if (!event.key || event.key === languageKey) updateLang(language());
      if (!event.key || event.key === themeKey) updateTheme(themePreference());
    };
    syncMedia();
    query.addEventListener("change", syncMedia);
    window.addEventListener("storage", syncPreferences);
    return () => {
      query.removeEventListener("change", syncMedia);
      window.removeEventListener("storage", syncPreferences);
    };
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.lang = lang === "zh" ? "zh-CN" : lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    root.dataset.theme = resolvedTheme;
    root.style.colorScheme = resolvedTheme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", resolvedTheme === "dark" ? "#0b1c27" : "#ebf4f8");
  }, [lang, resolvedTheme]);

  const setLang = useCallback((value: Language) => { save(languageKey, value); updateLang(value); }, []);
  const setTheme = useCallback((value: ThemePreference) => { save(themeKey, value); updateTheme(value); }, []);
  const t: Translate = useCallback((key, values) => {
    const template = (lang !== "en" && catalog[key]?.[lang === "ar" ? 0 : 1]) || key;
    return values ? template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
      Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : placeholder) : template;
  }, [lang]);
  const value = useMemo(() => ({ lang, setLang, theme, setTheme, resolvedTheme, t }), [lang, setLang, theme, setTheme, resolvedTheme, t]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useI18n() {
  const value = useContext(Context);
  if (!value) throw new Error("PreferencesProvider is required");
  return value;
}
