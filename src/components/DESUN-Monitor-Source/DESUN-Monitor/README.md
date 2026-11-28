# DESUN Solar Power · Monitor

Open **DESUN-Monitor.html** directly in Chrome. The file includes the application, React runtime, CSS, inline SVG artwork and licenses. No server, packages, fonts or network connection are needed to use it.

The demo opens a selected hybrid installation. Choose **My solar systems → Add system** to experience onboarding. Choose **Sunny daytime** beneath the flow diagram to change its operating conditions. Select a component in either Flow or Site view for its readings.

## Add the monitor to an existing Vite app

1. Copy **src/monitor/** into your application's source tree. All import paths inside that folder are relative. Keep your existing Vite configuration, entry point, app shell, backend and dependency lockfile.
2. Mount the default export from **Monitor.tsx** in your Monitor route. The component imports its scoped stylesheet. React 19 and React DOM 19 are the runtime dependencies.
3. To start with installation selection, pass `initialPage="Systems"`. The default is `"Overview"`.
4. Connect `onNavigate` to your existing router for **Home**, **Solutions** and **Projects**. Without that callback those destinations are disabled. **Monitor** opens the selected installation and **More** opens its settings. If your host already has a global bottom bar, pass `showDock={false}` to let the host supply it. The top-right settings button still opens More.
5. Keep the viewport meta tag's `viewport-fit=cover` when placing the page in a Capacitor WebView. The dock and sheet use safe-area insets.

Example route component, assuming your router already supplies `navigate`. Adjust the three paths to match your application.

```tsx
import Monitor from "./monitor/Monitor";

const routes = { Home: "/", Solutions: "/solutions", Projects: "/projects" };

export function MonitorRoute({ navigate }: { navigate: (path: string) => void }) {
  return (
    <Monitor
      initialPage="Systems"
      onNavigate={(destination) => navigate(routes[destination])}
    />
  );
}
```

| File in src/monitor | Responsibility |
| --- | --- |
| Monitor.tsx | Route state, installation selection, local demo preferences, alerts and settings |
| Glass.tsx | Shared icon set, optical selection lens, segmented control, icon button and native dialog sheet |
| monitor.css | Scoped theme tokens, optical surfaces, native-style controls, responsive layouts and motion preferences |
| model.ts | Typed installation, telemetry and history contracts, scenario dispatch, equipment readings and interval integration |
| Flow.tsx | Interactive vector equipment, direction arrows, animated flow and schematic site plan |
| Analytics.tsx | Signed historical series, accessible interactive chart, energy yield and period summary |
| Systems.tsx | Installations, topology selection, manual model entry and simulated pairing |
| Devices.tsx | Topology-aware device inventory, measurements and connection details |

The wordmark is typographic. All equipment illustrations are bundled vector geometry. The optional Site view is an illustrative floor plan of an installation. It does not represent a surveyed building. No Three.js dependency is required.

## Data adapter and future API work

The frontend receives data through the **MonitorSource** interface. `mockSource` is the default. Its synchronous getters read local snapshots. A future host data loader can fetch asynchronously and pass a memoized source backed by the latest completed responses.

| Existing endpoint | Adapter responsibility |
| --- | --- |
| `GET /api/monitor` | Normalize the selected installation's response into `Reading`, including source timestamp, nullable power, electrical measurements and connection state. |
| `GET /api/monitor/history?range=today` | Map the selected range to the server's supported request parameter. Normalize interval or meter readings into `History` with explicit units, periods and totals. |

The complete backend response schema and supported range values were not supplied. The TypeScript contracts describe the frontend boundary. The demo makes zero HTTP requests. For authenticated integration, use the existing host session, key cached responses by user, device and range, and ignore superseded responses after a selection change. Device authorization belongs on the server. No privileged configuration belongs in these frontend files.

Keep this route in demo mode until an authenticated live route has its own source identity, timestamps and connection states. A real outage should preserve its missing-data status. Demo samples belong only to an explicitly chosen demo source.

## Reading the simulation

- **Provenance.** Every installation is simulated. Pairing advances through Connecting and Connected locally. The serial and logger are editable demo identifiers. The model picker supports a generic profile, a manually supplied name and an unavailable model. Camera scanning is unavailable.
- **Topology.** On-grid has no battery and stops delivering power during a grid outage. Off-grid has no utility exchange. Hybrid can import, export, charge or discharge. Inapplicable scenarios are disabled with an explanation.
- **Power.** Positive grid power means import. Positive battery power means charging at the AC bus. The balance in kW is `PV + grid = served home load + battery charge + conversion loss`, using signed grid and battery terms. The illustrative conversion loss is 3% of delivered PV DC power. Excess production is curtailed if storage and the grid cannot absorb it. Demand above the available supply is reported separately.
- **Archive.** The deterministic archive runs from 1 January 2025 to 18 June 2026 at 14:30 on the demo clock. It uses 30-minute mean powers and carries stored energy between intervals. Today is a partial day. Week and Month cover the last 7 and 30 calendar days including today. Year shows the last 12 calendar months, including the partial current month.
- **Power and energy.** Today plots mean interval power in kW. Other ranges plot daily or monthly energy in kWh. Each interval contributes its mean kW multiplied by 0.5 hours. Peak is the maximum half-hour mean. Lifetime, yield, daily and period totals use this same archive.
- **Chart conventions.** Solar, consumption, grid import and battery discharge plot above zero. Grid export and battery charge plot below zero. The chart shows load as a positive demand magnitude. Use the legend to choose series. Drag or tap to inspect, or focus the chart and press the arrow keys, Home or End. Escape dismisses the keyboard selection.
- **Metrics.** Self-consumption is the share of converted PV energy retained on site, including energy sent to storage. Independence is the share of served household energy supplied without utility imports. Estimated savings are avoided imported kWh multiplied by the editable EGP tariff. Export compensation, standing charges and tariff tiers are excluded. The default 2.00 EGP/kWh is a sample input.
- **Operating scenarios and archive.** A scenario changes the current snapshot. Historical periods remain the same reference dataset so a user can compare scenarios without rewriting past energy. Refresh advances the simulated clock by 15 seconds at the selected operating point. Choosing a system starts it at sunny daytime.
- **Equipment.** Electrical, temperature, battery capacity and state-of-charge values are generic simulation fields. The health and string telemetry fields are unavailable in the fixtures. Offline and error states show unavailable live values. Stale readings retain their timestamp and stop animating.

## Rebuild and test

The included project runs independently. Node 24 was used for the build and tests. Run these commands in the extracted project directory.

```sh
npm ci
npm run dev
```

```sh
npm run standalone
npm run test:energy
npx playwright install chromium
npm run test:ui
```

`npm run build` checks TypeScript and generates the Vite build in **dist/**. The standalone command also regenerates **DESUN-Monitor.html** from that build. The UI tests accept an optional `CHROME_BIN` executable path. Both the browser suite and the simulation tests are included under **scripts/**.

The browser stores demo installations and preferences under `desun.monitor.demo.v1`. A browser that blocks local storage can still run the application for the current session.

## Verification scope

The standalone file ran directly from a file URL in Chromium with external HTTP requests blocked. Checks covered the 360, 390, 430, 768, 1024 and 1440 px layouts, light and dark appearances, sheet navigation, all applicable topology/scenario combinations, pairing, chart ranges and series, mouse, emulated touch, keyboard input, reduced motion, preference persistence and error recovery. Separate checks measured chart-label clipping, flow-label intersections, header collisions and dock indicator alignment. The React route also ran in Vite with the host navigation callbacks.

The numerical suite checks 600 dispatch combinations, 21 applicable scenario snapshots and 12 history range/topology combinations. Testing used browser emulation. Physical iOS, Android and production Capacitor builds were outside this run.
