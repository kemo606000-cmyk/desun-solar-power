import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
const paths: Record<string, string> = {
  home: "M3 11 12 4l9 7v9h-6v-6H9v6H3z",
  solutions: "m12 3 9 5-9 5-9-5z M3 12l9 5 9-5 M3 16l9 5 9-5",
  projects: "M3 7h7l2 2h9v10H3z M3 7V5h7l2 2h8v2",
  monitor: "M2 13h5l3-8 4 14 3-8 2 2h3",
  more: "M4 7h16 M4 12h16 M4 17h16",
  overview: "M3 4h7v7H3z M14 4h7v4h-7z M14 12h7v8h-7z M3 15h7v5H3z",
  analytics: "M3 20h18 M6 16v-5 M12 16V4 M18 16V8",
  devices:
    "M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M9 7h6 M10 17h4",
  bell: "M5 10a7 7 0 1 1 14 0c0 5 2 6 2 7H3c0-1 2-2 2-7z M10 20a2 2 0 0 0 4 0",
  sliders: "M4 7h8m5 0h3 M4 17h3m5 0h8 M12 4v6h5V4z M7 14v6h5v-6z",
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2 M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0z",
  moon: "M20 15a8.6 8.6 0 0 1-11-11A9 9 0 1 0 20 15z",
  pv: "M5 5h14l3 11H2z M9 5 8 16 M15 5l1 11M4 10h16M12 16v4m-5 0h10",
  battery: "M3 7h16v10H3z M22 10v4 M6 10v4m3-4v4m3-4v4",
  grid: "m6 21 6-18 6 18 M8 14h8 M5 8h14 M4 12h16 M6 21l10-7",
  inverter: "M6 3h12v18H6z M9 7h6 M9 12h6 M9 15h6 M10 18h1",
  load: "m2 11 10-8 10 8 M5 10v11h14V10 M10 21v-7h4v7",
  pin: "M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0z M14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0z",
  down: "m6 9 6 6 6-6",
  chev: "m9 5 7 7-7 7",
  back: "m14 5-7 7 7 7",
  close: "m6 6 12 12M18 6 6 18",
  plus: "M12 5v14M5 12h14",
  check: "m4 12 5 5L20 6",
  flow: "M3 4h5v5H3z M16 15h5v5h-5z M5.5 9v8.5H16 M14 6h6m-3-3 3 3-3 3",
  site: "m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15m6-12v15",
  bolt: "m13 2-9 12h7l-1 8 10-13h-7z",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M12 7v5l3 2",
  refresh: "M20 9a8 8 0 1 0 0 7 M20 3v6h-6",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  info: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M12 11v6m0-10v1",
  cloud: "M6 18a5 5 0 0 1-1-10 7 7 0 0 1 13-1 5.5 5.5 0 0 1 0 11z",
  link: "m9 15 6-6 M7 11l-2 2a4 4 0 0 0 6 6l2-2 M17 13l2-2a4 4 0 0 0-6-6l-2 2",
  wallet: "M3 6h16v3H3z M3 9h18v11H3z M16 13h5v3h-5z",
  qr: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h3v3h4v4h-4m-3-4v4",
  tools: "m4 20 8-8a6 6 0 0 1 7-8l-4 4 2 2 4-4a6 6 0 0 1-7 8l-8 8z",
};
export function Icon({ name, size = 19 }: { name: string; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function IconButton({
  icon,
  label,
  onClick,
  children,
}: {
  icon: string;
  label: string;
  onClick: () => void;
  children?: ReactNode;
}) {
  return (
    <button
      className="dm-icon glass"
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <Icon name={icon} />
      {children}
    </button>
  );
}
export type Option = {
  id: string;
  label: string;
  icon?: string;
  disabled?: boolean;
  title?: string;
};
export function Segments({
  options,
  value,
  onChange,
  label,
  className = "",
}: {
  options: Option[];
  value: string;
  onChange: (v: string) => void;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    const place = () => {
      const b = el.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
      if (b) {
        el.style.setProperty("--x", b.offsetLeft + "px");
        el.style.setProperty("--w", b.offsetWidth + "px");
      }
    };
    place();
    const ob = new ResizeObserver(place);
    ob.observe(el);
    return () => ob.disconnect();
  }, [value, options.length]);
  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      className={"dm-segments glass " + className}
    >
      <i className="dm-lens" aria-hidden="true" />
      {options.map((o) => (
        <button
          type="button"
          key={o.id}
          disabled={o.disabled}
          title={o.title}
          aria-pressed={o.id === value}
          onClick={() => onChange(o.id)}
        >
          {o.icon && <Icon name={o.icon} />}
          <span>{o.label}</span>
        </button>
      ))}
    </div>
  );
}
export function Sheet({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const r = useRef<HTMLDialogElement>(null),
    id = useId();
  useEffect(() => {
    const el = r.current!,
      old = document.activeElement as HTMLElement | null;
    el.showModal();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = prev;
      old?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={r}
      className="dm-sheet glass"
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === r.current) {
          const b = r.current.getBoundingClientRect();
          if (
            e.clientX < b.left ||
            e.clientX > b.right ||
            e.clientY < b.top ||
            e.clientY > b.bottom
          )
            onClose();
        }
      }}
    >
      <div className="sheet-top">
        <h2 id={id}>{title}</h2>
        <IconButton icon="close" label="Close panel" onClick={onClose} />
      </div>
      <div className="sheet-body">{children}</div>
    </dialog>
  );
}
export const styleVars = (obj: Record<string, string | number>) =>
  obj as CSSProperties;
