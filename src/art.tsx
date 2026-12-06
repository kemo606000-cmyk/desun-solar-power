/**
 * DESUN architectural illustration system.
 * Restrained, duotone SVG scenes used in place of photography —
 * consistent palette, no gradients-heavy effects, engineering aesthetic.
 */

const C = {
  sky: "#E7E9DF",
  skyDeep: "#DCE3D9",
  sand: "#E6E1D1",
  ground: "#DAD4C2",
  panel: "#17402F",
  panelLight: "#1F5240",
  cell: "#2E6B52",
  frame: "#0F3026",
  sun: "#C8B07A",
  wall: "#CFCCC0",
  wallDark: "#B8B4A6",
  dark: "#0F3026",
  mist: "#EFEFE8",
};

type Variant =
  | "hero" | "ongrid" | "offgrid" | "storage" | "streetlight" | "split"
  | "monitoring" | "consult" | "hotel" | "petroleum" | "factory" | "farm"
  | "parking" | "about";

function PanelArray({
  x, y, w, tilt = 0.55, n = 5, gap = 4,
}: { x: number; y: number; w: number; tilt?: number; n?: number; gap?: number }) {
  const rows = [] as React.ReactNode[];
  const pw = w / n;
  for (let i = 0; i < n; i++) {
    const px = x + i * (pw + gap);
    rows.push(
      <g key={i}>
        <polygon
          points={`${px},${y + pw * tilt} ${px + pw * 0.12},${y} ${px + pw - pw * 0.12},${y} ${px + pw},${y + pw * tilt}`}
          fill={C.panel}
        />
        {[1, 2].map((r) => (
          <line
            key={r}
            x1={px + pw * 0.12 + (pw * 0.76 * r) / 3}
            y1={y + 1}
            x2={px + pw * 0.12 + (pw * 0.76 * r) / 3 + pw * 0.06}
            y2={y + pw * tilt - 1}
            stroke={C.cell}
            strokeWidth="1"
          />
        ))}
      </g>
    );
  }
  return <g>{rows}</g>;
}

function Sun({ x, y, r = 16 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={C.sun} opacity="0.9" />
      <circle cx={x} cy={y} r={r + 9} fill="none" stroke={C.sun} strokeWidth="1.2" opacity="0.4" />
    </g>
  );
}

function scene(variant: Variant): React.ReactNode {
  switch (variant) {
    case "hero":
      return (
        <>
          <rect width="400" height="260" fill={C.sky} />
          <Sun x={318} y={62} r={22} />
          <rect x="0" y="196" width="400" height="64" fill={C.ground} />
          {/* city skyline */}
          <g fill={C.wallDark} opacity="0.55">
            <rect x="18" y="150" width="26" height="46" />
            <rect x="50" y="164" width="20" height="32" />
            <rect x="252" y="158" width="30" height="38" />
            <rect x="288" y="146" width="22" height="50" />
            <rect x="352" y="160" width="30" height="36" />
          </g>
          <rect x="0" y="120" width="400" height="76" fill={C.skyDeep} opacity="0.5" />
          {/* rooftop with panels */}
          <polygon points="60,196 200,120 340,196" fill={C.wall} />
          <PanelArray x={95} y={140} w={120} n={5} />
          <PanelArray x={170} y={158} w={105} n={4} />
        </>
      );
    case "ongrid":
      return (
        <>
          <rect width="400" height="260" fill={C.sky} />
          <Sun x={80} y={54} r={17} />
          <rect x="0" y="200" width="400" height="60" fill={C.ground} />
          <rect x="130" y="118" width="150" height="82" fill={C.wall} />
          <rect x="130" y="118" width="150" height="10" fill={C.wallDark} />
          <g fill={C.wallDark}>
            <rect x="146" y="138" width="18" height="20" /><rect x="176" y="138" width="18" height="20" />
            <rect x="146" y="168" width="18" height="20" /><rect x="176" y="168" width="18" height="20" />
            <rect x="228" y="138" width="18" height="20" /><rect x="258" y="138" width="18" height="20" />
            <rect x="228" y="168" width="18" height="20" /><rect x="258" y="168" width="18" height="20" />
          </g>
          <PanelArray x={40} y={150} w={70} n={3} tilt={0.7} />
          <line x1="75" y1="175" x2="130" y2="182" stroke={C.dark} strokeWidth="1.6" />
        </>
      );
    case "offgrid":
      return (
        <>
          <rect width="400" height="260" fill={C.skyDeep} />
          <Sun x={330} y={52} r={16} />
          <rect x="0" y="198" width="400" height="62" fill={C.sand} />
          {/* dunes */}
          <path d="M0 210 Q100 186 210 206 T400 198 V260 H0 Z" fill={C.ground} opacity="0.6" />
          <PanelArray x={60} y={140} w={130} n={4} tilt={0.75} />
          {/* battery cabinet */}
          <rect x="240" y="140" width="52" height="60" rx="4" fill={C.panel} />
          <rect x="248" y="150" width="36" height="8" rx="2" fill={C.cell} />
          <rect x="248" y="164" width="36" height="8" rx="2" fill={C.cell} />
          <circle cx="256" cy="186" r="3" fill={C.sun} />
          <line x1="190" y1="172" x2="240" y2="170" stroke={C.dark} strokeWidth="1.6" />
        </>
      );
    case "storage":
      return (
        <>
          <rect width="400" height="260" fill={C.mist} />
          <rect x="0" y="206" width="400" height="54" fill={C.ground} />
          {/* room wall */}
          <rect x="0" y="0" width="400" height="206" fill={C.wall} opacity="0.5" />
          {/* battery unit */}
          <rect x="150" y="90" width="100" height="116" rx="8" fill={C.panel} />
          <rect x="162" y="104" width="76" height="26" rx="4" fill={C.cell} />
          <text x="200" y="122" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700" fontFamily="Inter, sans-serif">LiFePO4</text>
          <rect x="162" y="140" width="76" height="8" rx="3" fill={C.panelLight} />
          <rect x="162" y="154" width="52" height="8" rx="3" fill={C.panelLight} />
          <rect x="162" y="168" width="64" height="8" rx="3" fill={C.panelLight} />
          <circle cx="230" cy="188" r="4" fill={C.sun} />
          {/* conduit */}
          <path d="M250 148 h34 v-60" stroke={C.dark} strokeWidth="2" fill="none" />
        </>
      );
    case "streetlight":
      return (
        <>
          <rect width="400" height="260" fill="#2A3B33" />
          <circle cx="316" cy="60" r="13" fill="#E8E4D2" opacity="0.9" />
          <rect x="0" y="205" width="400" height="55" fill="#222E28" />
          <g fill="#33443B">
            <rect x="30" y="168" width="22" height="37" /><rect x="300" y="176" width="26" height="29" />
            <rect x="352" y="170" width="20" height="35" />
          </g>
          {/* pole */}
          <rect x="146" y="58" width="7" height="150" rx="2" fill="#E8E6DC" />
          {/* all-in-one fixture */}
          <rect x="126" y="44" width="48" height="18" rx="4" fill="#E8E6DC" />
          <rect x="126" y="44" width="48" height="7" rx="3" fill={C.panel} />
          {/* light cone */}
          <polygon points="150,64 96,205 204,205" fill="#E8E4D2" opacity="0.16" />
          <ellipse cx="150" cy="205" rx="56" ry="8" fill="#E8E4D2" opacity="0.22" />
          {/* distant poles */}
          <rect x="258" y="92" width="4" height="114" fill="#5B6B60" />
          <rect x="250" y="84" width="20" height="9" rx="2" fill="#5B6B60" />
        </>
      );
    case "split":
      return (
        <>
          <rect width="400" height="260" fill={C.sky} />
          <Sun x={70} y={50} r={14} />
          <rect x="0" y="202" width="400" height="58" fill={C.ground} />
          {/* pole + separate lamp */}
          <rect x="150" y="70" width="7" height="132" rx="2" fill="#D9D6CA" />
          <rect x="150" y="70" width="44" height="5" fill="#D9D6CA" />
          <rect x="186" y="66" width="18" height="12" rx="3" fill="#D9D6CA" />
          {/* separate tilted panel on pole */}
          <polygon points="120,52 176,38 182,54 126,68" fill={C.panel} />
          <line x1="150" y1="62" x2="150" y2="70" stroke="#D9D6CA" strokeWidth="4" />
          <polygon points="157,84 176,205 128,205" fill={C.sun} opacity="0.14" />
          {/* second pole */}
          <rect x="286" y="96" width="5" height="106" fill="#B9B5A8" />
          <polygon points="266,84 308,73 312,85 270,96" fill={C.panel} opacity="0.85" />
        </>
      );
    case "monitoring":
      return (
        <>
          <rect width="400" height="260" fill={C.skyDeep} />
          <rect x="0" y="200" width="400" height="60" fill={C.ground} />
          {/* inverter cabinet */}
          <rect x="62" y="92" width="66" height="108" rx="5" fill={C.panel} />
          <rect x="72" y="104" width="46" height="30" rx="3" fill={C.cell} />
          <path d="M78 126 l8 -10 7 6 9 -14" stroke="#E8E4D2" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="78" cy="148" r="2.6" fill={C.sun} />
          <circle cx="90" cy="148" r="2.6" fill={C.wallDark} />
          <circle cx="102" cy="148" r="2.6" fill={C.wallDark} />
          {/* tablet */}
          <rect x="196" y="120" width="120" height="84" rx="8" fill={C.dark} transform="rotate(-4 256 162)" />
          <rect x="203" y="127" width="106" height="70" rx="5" fill="#F4F3EC" transform="rotate(-4 256 162)" />
          <g transform="rotate(-4 256 162)">
            <path d="M210 186 l16 -18 13 9 15 -22 14 10 17 -24" stroke={C.panel} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <PanelArray x={290} y={168} w={80} n={3} tilt={0.6} />
        </>
      );
    case "consult":
      return (
        <>
          <rect width="400" height="260" fill={C.mist} />
          <Sun x={326} y={58} r={18} />
          <rect x="0" y="204" width="400" height="56" fill={C.ground} />
          <PanelArray x={52} y={148} w={110} n={4} tilt={0.7} />
          <PanelArray x={210} y={160} w={90} n={3} tilt={0.7} />
          <rect x="170" y="120" width="86" height="6" rx="3" fill={C.dark} opacity="0.15" />
          <rect x="170" y="132" width="60" height="6" rx="3" fill={C.dark} opacity="0.1" />
        </>
      );
    case "hotel":
      return (
        <>
          <rect width="400" height="260" fill={C.sky} />
          <Sun x={64} y={52} r={15} />
          <rect x="0" y="204" width="400" height="56" fill={C.ground} />
          {/* hotel building */}
          <rect x="140" y="76" width="130" height="128" fill={C.wall} />
          <rect x="140" y="76" width="130" height="12" fill={C.wallDark} />
          {Array.from({ length: 4 }).map((_, r) =>
            Array.from({ length: 5 }).map((_, c) => (
              <rect key={r + "-" + c} x={152 + c * 23} y={98 + r * 26} width="13" height="14" fill={C.wallDark} />
            ))
          )}
          {/* palm */}
          <path d="M92 204 v-36" stroke={C.dark} strokeWidth="3" />
          <path d="M92 168 q-14 -8 -24 -2M92 168 q14 -8 24 -2M92 168 q-4 -14 -12 -18M92 168 q4 -14 12 -18" stroke={C.panelLight} strokeWidth="2.6" fill="none" strokeLinecap="round" />
          {/* roofline panels hint */}
          <PanelArray x={262} y={172} w={70} n={3} tilt={0.55} />
        </>
      );
    case "petroleum":
      return (
        <>
          <rect width="400" height="260" fill={C.skyDeep} />
          <rect x="0" y="200" width="400" height="60" fill={C.sand} />
          {/* storage tanks */}
          <g>
            <rect x="54" y="128" width="72" height="72" rx="8" fill={C.wall} />
            <rect x="54" y="128" width="72" height="12" rx="6" fill={C.wallDark} />
            <rect x="150" y="140" width="58" height="60" rx="7" fill={C.wallDark} />
            <rect x="150" y="140" width="58" height="10" rx="5" fill={C.panel} />
          </g>
          {/* pipeline */}
          <path d="M126 186 h24 M208 186 h30" stroke={C.dark} strokeWidth="2.4" />
          {/* street light row */}
          <rect x="262" y="96" width="5" height="104" fill="#C9C6B8" />
          <rect x="252" y="88" width="25" height="10" rx="3" fill={C.panel} />
          <polygon points="264,108 232,200 296,200" fill={C.sun} opacity="0.14" />
          <rect x="322" y="112" width="4" height="88" fill="#C9C6B8" />
          <rect x="314" y="105" width="20" height="9" rx="3" fill={C.panel} />
        </>
      );
    case "factory":
      return (
        <>
          <rect width="400" height="260" fill={C.sky} />
          <Sun x={322} y={50} r={15} />
          <rect x="0" y="202" width="400" height="58" fill={C.ground} />
          {/* factory */}
          <path d="M70 202 v-58 l40 -22 0 22 40 -22 0 22 40 -22 v80 z" fill={C.wall} />
          <rect x="70" y="144" width="120" height="8" fill={C.wallDark} opacity="0.7" />
          <g fill={C.wallDark}>
            <rect x="84" y="168" width="16" height="14" /><rect x="112" y="168" width="16" height="14" /><rect x="140" y="168" width="16" height="14" />
            <rect x="84" y="188" width="16" height="14" /><rect x="112" y="188" width="16" height="14" /><rect x="140" y="188" width="16" height="14" />
          </g>
          {/* roof panel array */}
          <PanelArray x={216} y={158} w={130} n={5} tilt={0.5} />
        </>
      );
    case "farm":
      return (
        <>
          <rect width="400" height="260" fill={C.sky} />
          <Sun x={80} y={52} r={16} />
          <rect x="0" y="190" width="400" height="70" fill={C.sand} />
          {/* field rows */}
          <g stroke={C.ground} strokeWidth="2.4">
            <line x1="0" y1="210" x2="400" y2="204" /><line x1="0" y1="226" x2="400" y2="222" /><line x1="0" y1="244" x2="400" y2="242" />
          </g>
          {/* palm rows */}
          {[46, 110, 174, 238, 302, 360].map((x, i) => (
            <g key={i} opacity={i % 2 ? 0.9 : 1}>
              <path d={`M${x} 208 v-30`} stroke={C.dark} strokeWidth="2.4" />
              <path d={`M${x} 178 q-10 -7 -18 -3M${x} 178 q10 -7 18 -3M${x} 178 q-2 -11 -8 -14M${x} 178 q2 -11 8 -14`} stroke={C.panelLight} strokeWidth="2" fill="none" strokeLinecap="round" />
            </g>
          ))}
          <PanelArray x={140} y={132} w={110} n={4} tilt={0.7} />
        </>
      );
    case "parking":
      return (
        <>
          <rect width="400" height="260" fill={C.sky} />
          <Sun x={62} y={54} r={14} />
          <rect x="0" y="196" width="400" height="64" fill={C.wall} opacity="0.4" />
          <rect x="0" y="210" width="400" height="50" fill={C.wallDark} opacity="0.5" />
          {/* carport structure */}
          <PanelArray x={60} y={96} w={280} n={6} tilt={0.35} />
          <g fill="#8B877A">
            <rect x="78" y="118" width="6" height="92" /><rect x="196" y="118" width="6" height="92" /><rect x="314" y="118" width="6" height="92" />
          </g>
          {/* cars */}
          <g fill={C.panel}>
            <path d="M110 210 h64 l-6 -18 h-52 z" opacity="0.85" />
            <path d="M230 210 h64 l-6 -18 h-52 z" opacity="0.85" />
          </g>
          <g fill="#333">
            <circle cx="124" cy="210" r="5" /><circle cx="160" cy="210" r="5" />
            <circle cx="244" cy="210" r="5" /><circle cx="280" cy="210" r="5" />
          </g>
        </>
      );
    case "about":
      return (
        <>
          <rect width="400" height="260" fill={C.skyDeep} />
          <Sun x={318} y={56} r={18} />
          <rect x="0" y="200" width="400" height="60" fill={C.ground} />
          {/* industrial facility */}
          <rect x="60" y="110" width="120" height="90" fill={C.wall} />
          <rect x="180" y="130" width="90" height="70" fill={C.wallDark} />
          <g fill={C.panel} opacity="0.75">
            <rect x="74" y="128" width="22" height="16" /><rect x="106" y="128" width="22" height="16" /><rect x="138" y="128" width="22" height="16" />
            <rect x="74" y="156" width="22" height="16" /><rect x="106" y="156" width="22" height="16" /><rect x="138" y="156" width="22" height="16" />
          </g>
          <PanelArray x={280} y={162} w={90} n={4} tilt={0.6} />
          <rect x="60" y="106" width="210" height="6" fill={C.dark} opacity="0.15" />
        </>
      );
  }
}

const PHOTO_BY_VARIANT: Partial<Record<Variant, string>> = {
  // Photos shipped with the app, including the documented project references.
  hero: "/desun-home-hero.jpg",
  ongrid: "/assets/solutions-hero.png",
  storage: "/assets/solution-storage.png",
  streetlight: "/assets/solution-lighting.png",
  consult: "/assets/solution-engineering.png",
  hotel: "/desun-recent-project.jpg",
  factory: "/Desun-Factory-project.jpg",
  petroleum: "/Tanmia-project.jpg",
  split: "/Plaza-obour-project.jpg",
  farm: "/Minya-solar-farm-project.jpg",
};

export function Art({
  variant, ratio = "4:3", radius,
}: { variant: Variant; ratio?: "4:3" | "16:9" | "3:2" | "21:9"; radius?: string }) {
  const H = ratio === "16:9" ? 225 : ratio === "3:2" ? 267 : ratio === "21:9" ? 171 : 300;
  const photo = PHOTO_BY_VARIANT[variant];

  return (
    <div
      className="art"
      style={{ aspectRatio: ratio.replace(":", "/"), overflow: "hidden", borderRadius: radius }}
      aria-hidden="true"
    >
      {photo ? (
        <img
          src={photo}
          alt=""
          loading="lazy"
          decoding="async"
          style={{ width: "100%", height: "100%", display: "block", objectFit: "cover" }}
        />
      ) : (
        <svg viewBox="0 0 400 260" style={{ width: "100%", height: "100%" }} preserveAspectRatio="xMidYMid slice" role="img">
          {scene(variant)}
          <rect width="400" height={H} fill="none" />
        </svg>
      )}
    </div>
  );
}

export type { Variant as ArtVariant };

