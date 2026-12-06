import { useLayoutEffect, useRef } from "react";

type Point = { x: number; y: number };
function transform(x: number, y: number, diameter: number, stretch = 0) {
  return `translate3d(${x - diameter / 2}px, ${y - diameter / 2}px, 0) scale(${1 + stretch}, ${1 - stretch / 2})`;
}

function curveY(x: number, points: Point[]) {
  const right = points.findIndex(point => point.x > x);
  if (right < 0) return points[points.length - 1].y;
  if (right === 0) return points[0].y;
  const a = points[right - 1];
  const b = points[right];
  const fraction = (x - a.x) / (b.x - a.x);
  const previous = points[right - 2] ?? a;
  const next = points[right + 1] ?? b;
  const slopeA = (b.y - previous.y) / (b.x - previous.x) * (b.x - a.x);
  const slopeB = (next.y - a.y) / (next.x - a.x) * (b.x - a.x);
  const f2 = fraction ** 2;
  const f3 = fraction ** 3;
  return (2 * f3 - 3 * f2 + 1) * a.y + (f3 - 2 * f2 + fraction) * slopeA
    + (-2 * f3 + 3 * f2) * b.y + (f3 - f2) * slopeB;
}

/** A single highlight remains mounted while route content changes underneath. */
export function RadialOrbit({ active, locale }: {
  active: string;
  locale: string;
}) {
  const orb = useRef<HTMLDivElement>(null);
  const animation = useRef<Animation | null>(null);
  useLayoutEffect(() => {
    const glass = orb.current;
    const host = glass?.parentElement;
    if (!host || !glass) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");

    function position(animate: boolean) {
      if (!host || !glass) return;
      const selected = host.querySelector<HTMLElement>(".glass-dock-tab[aria-current]");
      const box = host.getBoundingClientRect();
      if (!selected || !box.width) {
        animation.current?.cancel();
        animation.current = null;
        glass.hidden = true;
        return;
      }
      const diameter = glass.offsetWidth || 52;
      const center = (tab: Element) => {
        const rect = (tab.querySelector(".glass-circle") ?? tab).getBoundingClientRect();
        return { x: rect.left + rect.width / 2 - box.left, y: rect.top + rect.height / 2 - box.top };
      };
      const target = center(selected);
      const current = glass.getBoundingClientRect();
      const from = { x: current.left + current.width / 2 - box.left, y: current.top + current.height / 2 - box.top };
      const wasVisible = !glass.hidden && current.width > 0;
      animation.current?.cancel();
      animation.current = null;
      glass.style.transform = transform(target.x, target.y, diameter);
      glass.hidden = false;
      if (!animate || !wasVisible || reduce.matches || Math.abs(from.x - target.x) < 1) return;

      const points = Array.from(host.querySelectorAll(".glass-dock-tab"), center).sort((a, b) => a.x - b.x);
      const startOffset = from.y - curveY(from.x, points);
      const frames = Array.from({ length: 25 }, (_, index) => {
        const time = index / 24;
        const progress = 1 - (1 - time) ** 2.6;
        const x = from.x + (target.x - from.x) * progress;
        const y = curveY(x, points) + startOffset * (1 - progress);
        const stretch = Math.sin(time * Math.PI) * .105;
        return { transform: transform(x, y, diameter, stretch) };
      });
      animation.current = glass.animate(frames, { duration: 320, easing: "linear" });
    }

    position(true);
    let lastWidth = host.clientWidth;
    let lastHeight = host.clientHeight;
    const observed = new ResizeObserver(() => {
      if (host.clientWidth === lastWidth && host.clientHeight === lastHeight) return;
      lastWidth = host.clientWidth;
      lastHeight = host.clientHeight;
      position(false);
    });
    observed.observe(host);
    const onPreference = () => position(false);
    reduce.addEventListener("change", onPreference);
    return () => { observed.disconnect(); reduce.removeEventListener("change", onPreference); };
  }, [active, locale]);
  useLayoutEffect(() => () => { animation.current?.cancel(); }, []);
  return <div ref={orb} hidden className="glass-orbit" aria-hidden="true" />;
}
