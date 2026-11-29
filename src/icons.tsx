import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 22, ...rest }: P, children: React.ReactNode) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const IconSun = (p: P) => base(p, <>
  <circle cx="12" cy="12" r="4" />
  <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6" />
</>);

export const IconPanel = (p: P) => base(p, <>
  <path d="M3 5.5h18v10H3z" />
  <path d="M3 10.5h18M9 5.5v10M15 5.5v10" />
  <path d="M8 19.5h8M12 15.5v4" />
</>);

export const IconBattery = (p: P) => base(p, <>
  <rect x="3" y="7" width="15" height="10" rx="2" />
  <path d="M21 10.5v3" />
  <path d="M11.5 9.5 9 12.5h3l-2.5 3" />
</>);

export const IconGrid = (p: P) => base(p, <>
  <path d="M12 3v4M12 17v4M5 8.5l14 5M19 8.5l-14 5" />
  <circle cx="12" cy="9" r="1.4" />
  <circle cx="12" cy="15" r="1.4" />
</>);

export const IconHome = (p: P) => base(p, <>
  <path d="M4 11 12 4l8 7" />
  <path d="M6 9.5V20h12V9.5" />
  <path d="M10 20v-5h4v5" />
</>);

export const IconFactory = (p: P) => base(p, <>
  <path d="M4 20V9l5 3.5V9l5 3.5V6l6 4v10z" />
  <path d="M7.5 16.5h1.5M12 16.5h1.5M16.5 16.5H18" />
</>);

export const IconMonitorChart = (p: P) => base(p, <>
  <path d="M4 4v16h16" />
  <path d="M7.5 15.5 11 11l2.5 2.5L18.5 8" />
</>);

export const IconWrench = (p: P) => base(p, <>
  <path d="M14.5 6.5a4 4 0 0 0-5.3 5L4 16.7a2 2 0 1 0 2.8 2.8l5.2-5.2a4 4 0 0 0 5-5.3l-2.6 2.6-2.4-.6-.6-2.4z" />
</>);

export const IconStreetlight = (p: P) => base(p, <>
  <path d="M12 3v13M12 21v-5" />
  <path d="M12 3h5l2 3-2 3h-5" />
  <path d="M8 21h8" />
</>);

export const IconShield = (p: P) => base(p, <>
  <path d="M12 3 5 5.5v5c0 4.5 3 8.5 7 10 4-1.5 7-5.5 7-10v-5z" />
  <path d="m9.3 11.5 2 2 3.4-3.7" />
</>);

export const IconLeaf = (p: P) => base(p, <>
  <path d="M6 18C6 10 12 5 20 5c0 9-5 14-12.5 14" />
  <path d="M5 20c2-5 5.5-9 10-11.5" />
</>);

export const IconUsers = (p: P) => base(p, <>
  <circle cx="9" cy="8.5" r="3.2" />
  <path d="M3.5 20c.6-3.4 2.9-5.2 5.5-5.2s4.9 1.8 5.5 5.2" />
  <path d="M15.5 5.8a3.2 3.2 0 0 1 0 5.4M17.5 14.9c1.7.8 2.7 2.6 3 5.1" />
</>);

export const IconPhone = (p: P) => base(p, <>
  <path d="M6.8 3.5c.6 0 1.2.4 1.4 1l1 2.6c.2.6 0 1.3-.5 1.7l-1.2 1a12.8 12.8 0 0 0 6.7 6.7l1-1.2c.4-.5 1.1-.7 1.7-.5l2.6 1c.6.2 1 .8 1 1.4v2.3c0 .9-.7 1.6-1.6 1.5C10.5 20.4 3.6 13.5 3 5.1c-.1-.9.6-1.6 1.5-1.6z" />
</>);

export const IconMail = (p: P) => base(p, <>
  <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
  <path d="m4.5 7.5 7.5 5.5 7.5-5.5" />
</>);

export const IconPin = (p: P) => base(p, <>
  <path d="M12 21s-6.5-5.5-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.5 12 21 12 21z" />
  <circle cx="12" cy="10.3" r="2.3" />
</>);

export const IconClock = (p: P) => base(p, <>
  <circle cx="12" cy="12" r="8.5" />
  <path d="M12 7v5.2l3.2 1.9" />
</>);

export const IconChevronRight = (p: P) => base({ ...p, className: ["directional-icon", p.className].filter(Boolean).join(" ") }, <path d="m9.5 5.5 6.5 6.5-6.5 6.5" />);
export const IconChevronLeft = (p: P) => base({ ...p, className: ["directional-icon", p.className].filter(Boolean).join(" ") }, <path d="m14.5 5.5-6.5 6.5 6.5 6.5" />);
export const IconChevronDown = (p: P) => base(p, <path d="m5.5 9.5 6.5 6.5 6.5-6.5" />);

export const IconBell = (p: P) => base(p, <>
  <path d="M6 10a6 6 0 0 1 12 0c0 4 1.5 5.5 1.5 5.5h-15S6 14 6 10z" />
  <path d="M10 19a2.2 2.2 0 0 0 4 0" />
</>);

export const IconSearch = (p: P) => base(p, <>
  <circle cx="11" cy="11" r="6.5" />
  <path d="m16 16 4.5 4.5" />
</>);

export const IconX = (p: P) => base(p, <path d="M6 6l12 12M18 6 6 18" />);
export const IconCheck = (p: P) => base(p, <path d="m5 12.5 4.5 4.5L19 7.5" />);
export const IconAlert = (p: P) => base(p, <>
  <path d="M12 4 2.8 19.5h18.4z" />
  <path d="M12 10v4M12 16.8v.2" />
</>);
export const IconInfo = (p: P) => base(p, <>
  <circle cx="12" cy="12" r="8.5" />
  <path d="M12 11v5M12 8v.2" />
</>);

export const IconArrowRight = (p: P) => base({ ...p, className: ["directional-icon", p.className].filter(Boolean).join(" ") }, <path d="M4 12h16m-6.5-6.5L20 12l-6.5 6.5" />);
export const IconArrowLeft = (p: P) => base({ ...p, className: ["directional-icon", p.className].filter(Boolean).join(" ") }, <path d="M20 12H4m6.5-6.5L4 12l6.5 6.5" />);
export const IconArrowUp = (p: P) => base(p, <path d="M12 20V4m-6.5 6.5L12 4l6.5 6.5" />);
export const IconArrowDown = (p: P) => base(p, <path d="M12 4v16m-6.5-6.5L12 20l6.5-6.5" />);

export const IconDownload = (p: P) => base(p, <>
  <path d="M12 4v11m-5-4.5L12 15l5-4.5" />
  <path d="M5 19.5h14" />
</>);

export const IconGlobe = (p: P) => base(p, <>
  <circle cx="12" cy="12" r="8.5" />
  <path d="M3.5 12h17M12 3.5c2.5 2.3 3.8 5.2 3.8 8.5s-1.3 6.2-3.8 8.5c-2.5-2.3-3.8-5.2-3.8-8.5S9.5 5.8 12 3.5z" />
</>);

export const IconDoc = (p: P) => base(p, <>
  <path d="M7 3.5h7l4 4V20.5H7z" />
  <path d="M14 3.5V8h4" />
  <path d="M9.8 12.5h4.5M9.8 15.8h4.5" />
</>);

export const IconGauge = (p: P) => base(p, <>
  <path d="M4.5 17.5a8.5 8.5 0 1 1 15 0" />
  <path d="m12 13 3.5-3.8" />
  <circle cx="12" cy="13.8" r="1.4" />
</>);

export const IconZap = (p: P) => base(p, <path d="M13 3 5.5 13.5H11L10 21l7.5-10.5H12z" />);

export const IconVilla = (p: P) => base(p, <>
  <path d="M4 20v-9l5-3.5V20M9 20V7.5L20 4v16M4 20h16" />
  <path d="M12.5 8.5v3M16 8v5M12.5 14.5v2M16 16v1.5" />
</>);

export const IconFarm = (p: P) => base(p, <>
  <path d="M5 20v-6M5 14c0-3.5 2-6.5 5-8-1 3-1 6 0 8z" />
  <path d="M12 20v-8M12 12c0-4 2.5-7 6-8.5-1.2 3.5-1.2 7 0 8.5z" />
  <path d="M3 20h18" />
</>);

export const IconRefresh = (p: P) => base(p, <>
  <path d="M20 12a8 8 0 1 1-2.3-5.6M20 3.5V8h-4.5" />
</>);

export const IconFilter = (p: P) => base(p, <path d="M4 6h16M7 12h10M10 18h4" />);

export const IconCalculator = (p: P) => base(p, <>
  <rect x="5.5" y="3.5" width="13" height="17" rx="2" />
  <path d="M8.5 7.5h7" />
  <path d="M9 11.5h.2M12 11.5h.2M15 11.5h.2M9 14.5h.2M12 14.5h.2M15 14.5h.2M9 17.5h.2M12 17.5h.2M15 17.5h.2" />
</>);

export const IconConsult = (p: P) => base(p, <>
  <path d="M4.5 5.5h15v10.5h-8L7 19.5v-3.5H4.5z" />
  <path d="M8.5 9.5h7M8.5 12.5h4.5" />
</>);

export const IconBulb = (p: P) => base(p, <>
  <path d="M9.5 17.5c-.3-2-1-3-1.9-4a5.5 5.5 0 1 1 8.8 0c-.9 1-1.6 2-1.9 4z" />
  <path d="M9.8 20.5h4.4" />
</>);

export const IconLayers = (p: P) => base(p, <>
  <path d="m12 3.5 8.5 4.5L12 12.5 3.5 8z" />
  <path d="m4.5 12.5 7.5 4 7.5-4M4.5 16.5l7.5 4 7.5-4" />
</>);

export const IconClipboard = (p: P) => base(p, <>
  <rect x="5.5" y="4.5" width="13" height="16" rx="2" />
  <path d="M9 4.5V3h6v1.5" />
  <path d="M9 10h6M9 13.5h6M9 17h3.5" />
</>);

export const IconOffline = (p: P) => base(p, <>
  <path d="M5 10.5a10 10 0 0 1 4-2.3M12 6.5c2.9 0 5.5 1 7.5 2.7" />
  <path d="M8.5 13.8a6 6 0 0 1 2-1.2M15 13a6 6 0 0 1 1.7 1" />
  <circle cx="12" cy="17.5" r="1" fill="currentColor" stroke="none" />
  <path d="M4 4l16 16" />
</>);

export const IconBuilding = (p: P) => base(p, <>
  <path d="M5 20.5V5.5A1.5 1.5 0 0 1 6.5 4h7A1.5 1.5 0 0 1 15 5.5v15" />
  <path d="M15 9.5h3.5A1.5 1.5 0 0 1 20 11v9.5" />
  <path d="M3 20.5h18" />
  <path d="M8 8h1M11 8h1M8 11.5h1M11 11.5h1M8 15h1M11 15h1" />
</>);

export const IconMoon = (p: P) => base(p, <path d="M20.3 14.2a8.4 8.4 0 0 1-10.5-10.5A8.5 8.5 0 1 0 20.3 14.2Z"/>);
export const IconProjects = (p: P) => base(p, <><rect x="3.5" y="7.5" width="17" height="12.5" rx="2"/><path d="M8.5 7.5V6A2 2 0 0 1 10.5 4h3a2 2 0 0 1 2 2v1.5M3.5 12a22 22 0 0 0 17 0M12 12.5v2"/></>);
export const IconMore = (p: P) => base(p, <><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></>);
