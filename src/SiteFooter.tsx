import { COMPANY } from "./data";
import { useI18n } from "./i18n";
import { useNav } from "./nav";

export function SiteFooter() {
  const { t } = useI18n();
  const nav = useNav();
  return <footer className="home-contact site-contact" aria-label={t("Company information")}>
    <div><h2>{t(COMPANY.name)}</h2><address>{t(COMPANY.office[0])}</address>
      <small>© {new Date().getFullYear()} DESUN Solar Power</small></div>
    <div className="home-contact-links">
      <a href={`tel:${COMPANY.phoneHref}`}><bdi>{COMPANY.phone}</bdi></a>
      <a href={`mailto:${COMPANY.email}`}><bdi>{COMPANY.email}</bdi></a>
      {([{ name: "contact", label: "Contact" }, { name: "privacy", label: "Privacy Policy" }, { name: "terms", label: "Terms & Conditions" }] as const).map(item =>
        <a key={item.name} href={`#/${item.name}`} onClick={e => { if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) { e.preventDefault(); nav.navigate({ name: item.name }); } }}>{t(item.label)}</a>)}
    </div>
  </footer>;
}
