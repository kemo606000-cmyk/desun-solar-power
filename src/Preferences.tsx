import { useI18n, type Language, type ThemePreference } from "./i18n";
import { IconCheck, IconMonitorChart, IconMoon, IconSun } from "./icons";
import { Sheet } from "./ui";

const languages = [
  { value: "en", name: "English" },
  { value: "ar", name: "العربية" },
  { value: "zh", name: "简体中文" },
] as const;
const themes = [
  { value: "light", name: "Light", icon: IconSun },
  { value: "dark", name: "Dark", icon: IconMoon },
  { value: "system", name: "System Default", icon: IconMonitorChart },
] as const;

export function PreferenceOptions({ section }: { section: "language" | "theme" }) {
  const { t, lang, setLang, theme, setTheme } = useI18n();
  // Keep native radio semantics and arrow-key navigation in both layouts.
  return <form onSubmit={event => event.preventDefault()}><fieldset className={'prefs-options prefs-' + section}>
    <legend>{t(section === "language" ? "Language" : "Appearance")}</legend>
    <div className="prefs-choices">
      {section === "language" ? languages.map(option =>
        <label key={option.value} className="prefs-choice">
          <input type="radio" name="desun-language" value={option.value} checked={option.value === lang}
            onChange={() => setLang(option.value as Language)} />
          <span className="prefs-choice-body"><span dir="auto" lang={option.value === "zh" ? "zh-CN" : option.value}>{option.name}</span><IconCheck size={15} /></span>
        </label>
      ) : themes.map(({ value, name, icon: Icon }) =>
        <label key={value} className="prefs-choice">
          <input type="radio" name="desun-theme" value={value} checked={value === theme}
            onChange={() => setTheme(value as ThemePreference)} />
          <span className="prefs-choice-body"><Icon size={18} /><span>{t(name)}</span></span>
        </label>
      )}
    </div>
  </fieldset></form>;
}

export function PreferencesSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  return <Sheet open={open} onClose={onClose} title={t("Display settings")}>
    <PreferenceOptions section="language" />
    <PreferenceOptions section="theme" />
  </Sheet>;
}
