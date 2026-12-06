import { useId, useEffect, useRef, useState, type CSSProperties } from "react";
import { useI18n } from "../../i18n";
import { IconBattery, IconGrid, IconHome, IconPanel } from "../../icons";
import residentialScene from "../../assets/figma/residential-front-photo.webp";
import industrialScene from "../../assets/figma/industrial.webp";
import commercialScene from "../../assets/figma/commercial.webp";
import "./architecture-scene.css";

type Point = readonly [x: number, y: number];
type Equipment = "pv" | "load" | "inverter" | "battery" | "grid";
type Circuit = Exclude<Equipment, "inverter">;

interface Scene {
  image: string;
  photo?: boolean;
  inverter: Point;
  paths: Record<Circuit, readonly [Point, Point, Point, Point]>;
  cards: Partial<Record<Circuit, Point>>;
}

const scenes = {
  garden: {
    image: residentialScene,
    photo: true,
    // The transparent architectural artwork is 2:1. Draw at (0,66), 396 × 198.
    // Coordinates are in the same 396 × 340 space for both appearance modes.
    inverter: [236, 216],
    paths: {
      pv: [[190, 105], [190, 138], [236, 164], [236, 216]],
      load: [[272, 156], [256, 156], [256, 216], [236, 216]],
      battery: [[272, 255], [248, 255], [248, 229], [236, 216]],
      grid: [[123, 225], [146, 225], [146, 216], [236, 216]],
    },
    cards: { pv: [132, 0], load: [272, 128], grid: [4, 198], battery: [272, 228] },
  },
  "industrial-demo": {
    image: industrialScene,
    inverter: [225, 199],
    paths: {
      pv: [[176, 113], [195, 133], [212, 164], [225, 199]],
      load: [[120, 171], [139, 185], [191, 208], [225, 199]],
      battery: [[248, 221], [242, 221], [232, 205], [225, 199]],
      grid: [[288, 223], [254, 239], [204, 211], [225, 199]],
    },
    cards: { pv: [263, 100], load: [14, 222], grid: [263, 246] },
  },
  "commercial-demo": {
    image: commercialScene,
    inverter: [236, 222],
    paths: {
      pv: [[180, 73], [197, 85], [216, 161], [236, 222]],
      load: [[151, 137], [175, 160], [210, 220], [236, 222]],
      battery: [[259, 238], [244, 234], [241, 226], [236, 222]],
      grid: [[285, 238], [264, 257], [224, 232], [236, 222]],
    },
    cards: { battery: [263, 100], load: [14, 222], grid: [263, 246] },
  },
} satisfies Record<string, Scene>;

export type ArchitectureSite = keyof typeof scenes;

export function getArchitectureSite(siteId: string): ArchitectureSite | undefined {
  if (siteId === "backend-demo") return "garden";
  return Object.prototype.hasOwnProperty.call(scenes, siteId) ? siteId as ArchitectureSite : undefined;
}

const equipmentLabels: Record<Equipment, string> = {
  pv: "Solar array",
  load: "Home load",
  inverter: "Inverter",
  battery: "Battery",
  grid: "Utility grid",
};

const circuitColors: Record<Circuit, string> = {
  pv: "#4ebcff",
  load: "#63cbff",
  battery: "#66dcc0",
  grid: "#ffc76f",
};
const circuitIcons = { pv: IconPanel, load: IconHome, battery: IconBattery, grid: IconGrid };

const canvas = { width: 396, height: 284 };
const position = ([x, y]: Point, height = canvas.height): CSSProperties => ({
  left: `${100 * x / canvas.width}%`,
  top: `${100 * y / height}%`,
});

/** Animate only the visible value between received samples, never the source reading. */
export function AnimatedReading({ value, format, digits = 2, suffix = "" }: {
  value: number | null | undefined;
  format: (value: number | null, digits?: number) => string;
  digits?: number;
  suffix?: string;
}) {
  const target = value == null || !Number.isFinite(value) ? null : value;
  const [shown, setShown] = useState<number | null>(target);
  const current = useRef<number | null>(target);
  useEffect(() => {
    const start = current.current;
    if (target === null || start === null || start === target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      current.current = target; setShown(target); return;
    }
    let frame = 0;
    const begin = performance.now();
    const update = (now: number) => {
      const p = Math.min(1, (now - begin) / 360);
      const next = p === 1 ? target : start + (target - start) * (1 - Math.pow(1 - p, 3));
      current.current = next; setShown(next);
      if (p < 1) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return <bdi dir="ltr" className="architecture-reading" aria-label={format(target, digits) + (target === null ? "" : suffix)}>
    <span aria-hidden="true">{format(target === null ? null : shown ?? target, digits)}{target !== null ? suffix : ""}</span>
  </bdi>;
}

type Reading = {
  state: string;
  soc: number | null;
  power: Record<Circuit, number> | null;
  componentPower?: Partial<Record<Circuit, number | null>>;
  flowVerified?: boolean;
};

function DirectionMark({ from, to, reverse }: { from: Point; to: Point; reverse: boolean }) {
  const angle = Math.atan2(to[1] - from[1], to[0] - from[0]) * 180 / Math.PI;
  const x = (from[0] + to[0]) / 2;
  const y = (from[1] + to[1]) / 2;
  return <path className="architecture-chevron" d="m-3 -3 4 3-4 3"
    transform={`translate(${x} ${y}) rotate(${angle + (reverse ? 180 : 0)})`} />;
}

export function ArchitectureScene({ site, systemType, reading, inspect, format }: {
  site: ArchitectureSite;
  systemType: string;
  reading: Reading;
  inspect: (equipment: Equipment) => void;
  format: (value: number | null, digits?: number) => string;
}) {
  const { t } = useI18n();
  const { image, paths, cards: cardPositions, inverter, photo }: Scene = scenes[site];
  const height = photo ? 340 : 284;
  const uid = useId();
  const { power, soc } = reading;
  const circuits = (Object.keys(paths) as Circuit[]).filter(circuit =>
    !(circuit === "battery" && systemType === "On-Grid") && !(circuit === "grid" && systemType === "Off-Grid"));
  const hotspotLabel = (equipment: Equipment) =>
    t("Inspect {device}", { device: t(equipmentLabels[equipment]) });
  const canAnimate = reading.flowVerified !== false && power !== null && (reading.state === "Demo" || reading.state === "Online");

  const label = (equipment: Circuit) => {
    if (equipment === "load" && site !== "garden") return "Building load";
    if (equipment === "grid" && Math.abs(power?.grid ?? 0) > .001) return (power?.grid ?? 0) > 0 ? "Grid import" : "Grid export";
    if (equipment === "battery" && Math.abs(power?.battery ?? 0) > .001 && site !== "garden") {
      return (power?.battery ?? 0) > 0 ? "Battery charge" : "Battery discharge";
    }
    return equipmentLabels[equipment];
  };

  return <div className="architecture-scene" data-site={site} data-photo={photo ? "true" : undefined} role="group" aria-label={t("System diagram")}>
    {site === "garden" && !photo && <div className="architecture-halo" aria-hidden="true"/>}
    <img className="architecture-image" src={image} width={photo ? 1774 : 1188} height={photo ? 887 : 852} alt="" decoding="async" draggable={false} />
    <svg className="architecture-wires" direction="ltr" viewBox={`0 0 ${canvas.width} ${height}`} aria-hidden="true">
      {circuits.map(circuit => {
        const points = paths[circuit];
        const path = "M" + points.map(point => point.join(" ")).join(" L");
        const signedPower = power?.[circuit] ?? 0;
        // Positive grid imports. Positive battery charges. Paths are authored toward the inverter.
        const reverse = circuit === "load" || (circuit === "battery" ? signedPower > 0 : signedPower < 0);
        const active = canAnimate && Number.isFinite(signedPower) && Math.abs(signedPower) > .001 && ((circuit !== "pv" && circuit !== "load") || signedPower > 0);
        return <g key={circuit} style={{ color: circuitColors[circuit] }} data-circuit={circuit}
          data-flow={active ? (reverse ? "outbound" : "inbound") : "inactive"}>
          <path className="architecture-conduit" d={path} />
          {active && <>
            <path className="architecture-current-line" d={path} />
            <path className={`architecture-particles flow-current${reverse ? " reverse" : ""}`} d={path} pathLength={100} />
            <DirectionMark from={points[1]} to={points[2]} reverse={reverse} />
          </>}
        </g>;
      })}
    </svg>
    {(["inverter", ...circuits] as Equipment[]).map(equipment => <button className="architecture-hotspot"
      key={equipment} data-equipment={equipment} type="button" aria-label={hotspotLabel(equipment)}
      style={{ ...position(equipment === "inverter" ? inverter : paths[equipment][0], height),
        "--hotspot-color": equipment === "inverter" ? "#51b9ff" : circuitColors[equipment] } as CSSProperties}
      onClick={() => inspect(equipment)} />)}
    {photo && <button className="architecture-inverter-chip" type="button" onClick={() => inspect("inverter")} aria-label={hotspotLabel("inverter")}><span>{t("Inverter")}</span><small>{t(reading.state)}</small></button>}
    {circuits.map(circuit => {
      const anchor = cardPositions[circuit];
      if (!anchor) return null;
      const Icon = circuitIcons[circuit];
      const value = power?.[circuit] ?? reading.componentPower?.[circuit];
      const showCharge = circuit === "battery" && site === "garden" && soc !== null;
      return <button className="architecture-card" key={circuit} data-equipment={circuit} style={position(anchor, height)}
        aria-describedby={`${uid}-${circuit}`} onClick={() => inspect(circuit)} type="button">
        <span className="architecture-card-label"><Icon size={14}/>{t(label(circuit))}</span>
        <strong id={`${uid}-${circuit}`}><AnimatedReading value={value == null ? null : Math.abs(value)} format={format} digits={site === "industrial-demo" ? 0 : 2} suffix=" kW"/></strong>
        {showCharge && <small><AnimatedReading value={soc} format={format} digits={0} suffix="%"/></small>}
      </button>;
    })}
  </div>;
}

export function EquipmentArtwork({ site }: { site: ArchitectureSite }) {
  return <div className="equipment-artwork" aria-hidden="true">
    <img src={scenes[site].image} width={site === "garden" ? 1774 : 1188} height={site === "garden" ? 887 : 852} alt="" decoding="async" draggable={false} />
  </div>;
}
