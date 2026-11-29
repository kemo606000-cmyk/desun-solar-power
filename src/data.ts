import type { ArtVariant } from "./art";

/* ------------------------------------------------------------------ */
/* Company                                                             */
/* ------------------------------------------------------------------ */

export const COMPANY = {
  name: "DESUN Solar Power Egypt",
  office: ["Obour City, 5th District, Block 80, Building 25"],
  email: "info@desuneg.org",
  phone: "+20 11 07120994",
  phoneHref: "+201107120994",
  hours: "Saturday – Thursday · 9:00 – 17:00",
  support: "24/7",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=5th+District+El+Obour+City+Qalyubia+Governorate+Egypt",
};

/* ------------------------------------------------------------------ */
/* Solutions                                                           */
/* ------------------------------------------------------------------ */

export type Solution = {
  id: string;
  title: string;
  short: string;
  category: "Solar Systems" | "Energy Storage" | "Solar Lighting" | "Engineering Services";
  art: ArtVariant;
  tagline: string;
  overview: string;
  benefits: string[];
  howItWorks: string[];
  highlights: { k: string; v: string }[];
  applications: string[];
  projectIds: string[];
};

export const SOLUTION_CATEGORIES = [
  "All",
  "Solar Systems",
  "Energy Storage",
  "Solar Lighting",
  "Engineering Services",
] as const;

export const SOLUTIONS: Solution[] = [
  {
    id: "on-grid",
    title: "On-Grid Solar Systems",
    short: "Net-metered rooftop and ground-mount plants that offset daytime consumption and export surplus to the utility.",
    category: "Solar Systems",
    art: "ongrid",
    tagline: "Offset daytime consumption and export surplus to the utility.",
    overview:
      "DESUN on-grid systems connect your facility directly to the utility network. Solar generation feeds your loads first, reducing the energy you buy during daylight hours, while net-metering agreements allow surplus production to be exported back to the grid for credit.",
    benefits: [
      "Direct reduction in monthly electricity bills",
      "Highest return per installed kilowatt",
      "Net-metering export of surplus energy",
      "Simple architecture with fewer components",
      "Scalable from residential rooftops to MW-scale plants",
    ],
    howItWorks: [
      "PV arrays convert sunlight into DC electricity",
      "Grid-tied inverters convert DC to grid-synchronized AC power",
      "Facility loads consume solar energy first",
      "Surplus is exported to the utility under net metering",
      "The grid automatically covers any shortfall",
    ],
    highlights: [
      { k: "System type", v: "Grid-tied, net-metered" },
      { k: "Configuration", v: "Rooftop or ground-mount" },
      { k: "Energy storage", v: "Optional / not required" },
      { k: "Grid interaction", v: "Import & export" },
      { k: "Monitoring", v: "DESUN solar monitoring" },
      { k: "Suitable for", v: "Factories, hotels, farms, commercial" },
    ],
    applications: ["Industrial facilities", "Commercial buildings", "Hotels", "Agricultural operations"],
    projectIds: ["plaza-alsalam", "nogoum-farm"],
  },
  {
    id: "off-grid",
    title: "Off-Grid Solar Systems",
    short: "Autonomous generation with lithium storage and backup sizing for remote sites, farms and desert facilities.",
    category: "Solar Systems",
    art: "offgrid",
    tagline: "Fully autonomous power for sites beyond the grid.",
    overview:
      "Where the utility network is unavailable or unreliable, DESUN designs autonomous systems that combine PV generation with lithium battery storage. Every system is sized against your actual load profile, autonomy requirements and site conditions — not against catalog assumptions.",
    benefits: [
      "Complete independence from the utility grid",
      "Lithium storage sized to real consumption patterns",
      "Backup capacity for critical loads",
      "Engineered for remote and desert environments",
      "Quiet, clean alternative to continuous generator operation",
    ],
    howItWorks: [
      "PV arrays generate power during daylight hours",
      "Charge controllers manage battery charging safely",
      "Lithium batteries store energy for night and cloudy periods",
      "Off-grid inverters supply AC power to your loads",
      "Optional generator input covers extended low-yield periods",
    ],
    highlights: [
      { k: "System type", v: "Autonomous / standalone" },
      { k: "Storage", v: "Lithium (LiFePO4)" },
      { k: "Backup input", v: "Generator compatible" },
      { k: "Sizing basis", v: "Load profile & autonomy target" },
      { k: "Monitoring", v: "DESUN solar monitoring" },
      { k: "Suitable for", v: "Farms, remote sites, desert facilities" },
    ],
    applications: ["Remote farms", "Desert facilities", "Construction sites", "Isolated communities"],
    projectIds: ["desun-factory"],
  },
  {
    id: "streetlight-integrated",
    title: "Integrated Solar Street Lights",
    short: "All-in-one poles with built-in panel, battery and LED optics.",
    category: "Solar Lighting",
    art: "streetlight",
    tagline: "All-in-one lighting, no trenching, no cabling.",
    overview:
      "DESUN integrated street lights combine the PV panel, lithium battery, charge controller and LED optics in a single compact fixture mounted on the pole. With no underground cabling, installation is fast and disruption to existing infrastructure is minimal.",
    benefits: [
      "No trenching or underground cabling required",
      "Fast installation on existing or new poles",
      "Automatic dusk-to-dawn operation",
      "Independent operation per unit — one fault never darkens a row",
      "Minimal maintenance footprint",
    ],
    howItWorks: [
      "The built-in panel charges the internal battery by day",
      "A light sensor activates the lamp automatically at dusk",
      "LED optics deliver the designed road illumination profile",
      "Smart control adapts output through the night",
      "The cycle repeats fully independent of the grid",
    ],
    highlights: [
      { k: "Configuration", v: "All-in-one fixture" },
      { k: "Panel & battery", v: "Integrated in fixture" },
      { k: "Operation", v: "Automatic dusk-to-dawn" },
      { k: "Cabling", v: "None" },
      { k: "Installation", v: "Pole-mounted, single unit" },
      { k: "Suitable for", v: "Roads, compounds, perimeters, parking" },
    ],
    applications: ["Roads and streets", "Facility perimeters", "Parking areas", "Public spaces"],
    projectIds: ["tanmia-petroleum"],
  },
  {
    id: "streetlight-split",
    title: "Split-Type Solar Street Lights",
    short: "Separate tilted arrays for higher yield and easier maintenance.",
    category: "Solar Lighting",
    art: "split",
    tagline: "Separate tilted arrays for higher yield and easier maintenance.",
    overview:
      "In the split-type configuration, the solar array is mounted separately from the lamp, allowing the panel to be tilted to its optimal angle regardless of lamp position. This increases energy yield and simplifies long-term servicing of both components.",
    benefits: [
      "Higher energy yield from optimally tilted panels",
      "Easier maintenance access to panel and lamp separately",
      "Larger panel capacity per pole where needed",
      "Flexible placement on existing infrastructure",
      "Well suited to demanding illumination schedules",
    ],
    howItWorks: [
      "A separate tilted PV array charges the battery bank",
      "The controller manages charge, discharge and lighting profile",
      "The LED lamp operates on its programmed schedule",
      "Panel angle is set for maximum seasonal yield",
      "Each pole operates independently",
    ],
    highlights: [
      { k: "Configuration", v: "Split panel + lamp" },
      { k: "Panel mounting", v: "Optimally tilted" },
      { k: "Battery", v: "Pole or base mounted" },
      { k: "Maintenance", v: "Component-level access" },
      { k: "Yield", v: "Higher than integrated" },
      { k: "Suitable for", v: "Roads, hotels, industrial areas" },
    ],
    applications: ["Hotel grounds", "Industrial roads", "Campus lighting", "Perimeter roads"],
    projectIds: ["plaza-alobour"],
  },
  {
    id: "energy-storage",
    title: "Home Energy Storage",
    short: "Hybrid PV, battery and intelligent energy management for reliable power.",
    category: "Energy Storage",
    art: "storage",
    tagline: "Store your solar. Take back control of your power.",
    overview:
      "DESUN home energy storage combines hybrid PV with LiFePO4 battery systems and intelligent energy management. Solar powers your home by day, surplus charges the battery, and stored energy carries you through the evening — with the grid and generator as managed fallback sources.",
    benefits: [
      "Use your own solar energy day and night",
      "LiFePO4 chemistry with long cycle life",
      "Automatic, seamless switchover during outages",
      "Intelligent management of solar, battery, grid and generator",
      "Full visibility through the DESUN monitoring experience",
    ],
    howItWorks: [
      "PV panels feed the hybrid inverter",
      "The inverter powers home loads directly from solar",
      "Surplus energy charges the LiFePO4 battery",
      "Stored energy discharges to cover evening and night loads",
      "Grid and generator supply additional energy when applicable",
    ],
    highlights: [
      { k: "Architecture", v: "Hybrid PV + battery" },
      { k: "Battery chemistry", v: "LiFePO4" },
      { k: "Energy sources", v: "Solar, battery, grid, generator" },
      { k: "Backup behavior", v: "Automatic switchover" },
      { k: "Management", v: "Intelligent energy management" },
      { k: "Suitable for", v: "Homes, villas" },
    ],
    applications: ["Private homes", "Villas", "Small commercial loads", "Backup-critical loads"],
    projectIds: [],
  },
  {
    id: "monitoring",
    title: "Solar Monitoring",
    short: "Real-time performance monitoring, string-level analytics and fault alerts.",
    category: "Engineering Services",
    art: "monitoring",
    tagline: "Every kilowatt, measured and verified.",
    overview:
      "DESUN monitoring gives owners live visibility of generation, consumption, battery state and grid interaction. String-level analytics surface underperformance early, and automatic fault alerts mean issues are addressed before they become losses.",
    benefits: [
      "Real-time generation and consumption data",
      "String-level performance analytics",
      "Automatic fault and underperformance alerts",
      "Performance ratio tracking over time",
      "Informed O&M planning based on real data",
    ],
    howItWorks: [
      "Data loggers collect inverter and sensor readings",
      "Measurements stream to the monitoring platform",
      "Analytics compare actual vs. expected performance",
      "Alerts are raised on faults and deviations",
      "Owners and O&M teams act on the same data",
    ],
    highlights: [
      { k: "Data resolution", v: "Real-time" },
      { k: "Granularity", v: "String-level analytics" },
      { k: "Alerting", v: "Automatic fault alerts" },
      { k: "Coverage", v: "Generation, consumption, battery, grid" },
      { k: "Access", v: "Mobile application" },
      { k: "Suitable for", v: "All DESUN systems" },
    ],
    applications: ["System owners", "O&M teams", "Facility managers", "Performance audits"],
    projectIds: [],
  },
  {
    id: "consultation",
    title: "Engineering Consultation",
    short: "Feasibility studies, energy audits, yield simulation and technical documentation.",
    category: "Engineering Services",
    art: "consult",
    tagline: "Engineering discipline behind every kilowatt.",
    overview:
      "Before any hardware is specified, DESUN engineers study your site and consumption. Feasibility studies, energy audits, yield simulation and complete technical documentation give you a clear, verified basis for investment decisions.",
    benefits: [
      "Evidence-based feasibility before investment",
      "Energy audits based on actual consumption data",
      "Yield simulation for realistic expectations",
      "Complete technical documentation package",
      "Independent technical review of existing systems",
    ],
    howItWorks: [
      "Site survey and data collection",
      "Consumption analysis and energy audit",
      "Yield simulation and system sizing",
      "Technical documentation and specification",
      "Review of results with the client",
    ],
    highlights: [
      { k: "Scope", v: "Feasibility → documentation" },
      { k: "Inputs", v: "Site survey, consumption data" },
      { k: "Tools", v: "Yield simulation" },
      { k: "Deliverables", v: "Technical documentation" },
      { k: "Team", v: "DESUN engineering" },
      { k: "Suitable for", v: "All project scales" },
    ],
    applications: ["New projects", "Expansions", "Retrofit assessments", "Investment decisions"],
    projectIds: [],
  },
  {
    id: "o-m",
    title: "Operation & Maintenance",
    short: "Preventive cleaning, thermographic inspection, inverter servicing and uptime support.",
    category: "Engineering Services",
    art: "factory",
    tagline: "Keeping every system at rated performance.",
    overview:
      "Solar plants lose yield quietly — soiling, hot spots, connection degradation. DESUN O&M programs combine scheduled preventive cleaning, thermographic inspection and inverter servicing to keep systems producing at their designed level year after year.",
    benefits: [
      "Preventive panel cleaning programs",
      "Thermographic inspection of arrays and connections",
      "Inverter servicing and firmware upkeep",
      "Uptime support with defined response",
      "Long-term protection of your investment",
    ],
    howItWorks: [
      "Scheduled preventive maintenance visits",
      "Panel cleaning against soiling losses",
      "Thermographic scans detect hot spots early",
      "Inverter service keeps conversion efficient",
      "Monitoring data drives the maintenance plan",
    ],
    highlights: [
      { k: "Scope", v: "Preventive & corrective" },
      { k: "Cleaning", v: "Scheduled programs" },
      { k: "Diagnostics", v: "Thermographic inspection" },
      { k: "Inverters", v: "Servicing & updates" },
      { k: "Support", v: "24/7" },
      { k: "Suitable for", v: "All system types" },
    ],
    applications: ["Rooftop plants", "Ground-mount plants", "Street lighting fleets", "Storage systems"],
    projectIds: [],
  },
];

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

export type Project = {
  id: string;
  name: string;
  solution: string;
  solutionShort: string;
  location: string;
  sector: "Commercial" | "Industrial" | "Agriculture";
  filterTags: ("On-Grid" | "Off-Grid" | "Solar Lighting" | "Industrial" | "Commercial" | "Agriculture")[];
  art: ArtVariant;
  image?: string;
  overview: string;
  challenge: string;
  desunSolution: string;
  details: { k: string; v: string }[];
  results: string[];
};

export const PROJECT_FILTERS = [
  "All", "On-Grid", "Off-Grid", "Solar Lighting", "Industrial", "Commercial", "Agriculture",
] as const;

export const PROJECTS: Project[] = [
  {
    id: "plaza-alsalam",
    name: "Plaza Al-Salam Hotel",
    solution: "On-Grid Solar Power",
    solutionShort: "On-Grid",
    location: "Egypt",
    sector: "Commercial",
    filterTags: ["On-Grid", "Commercial"],
    art: "hotel",
    image: "/photos/desun-recent-project.webp",
    overview:
      "A grid-tied solar installation for Plaza Al-Salam Hotel, engineered to offset the hotel's substantial daytime electricity consumption — air conditioning, kitchens, laundry and guest facilities — directly at the source.",
    challenge:
      "Hotels concentrate their consumption precisely when electricity tariffs bite hardest: daytime cooling, laundry and kitchen operations. Any solar solution had to integrate with a running hotel without disrupting guests or operations.",
    desunSolution:
      "DESUN engineered a net-metered on-grid PV system for the hotel, with arrays positioned for maximum daytime yield and grid synchronization managed by grid-tied inverters. The system was installed and commissioned around the hotel's operational schedule.",
    details: [
      { k: "Solution", v: "On-Grid Solar Power" },
      { k: "Facility type", v: "Hotel" },
      { k: "Grid interaction", v: "Net-metered" },
      { k: "Commissioning", v: "Delivered & commissioned" },
      { k: "Monitoring", v: "Connected" },
    ],
    results: [
      "Daytime consumption offset directly by solar generation",
      "Reduced monthly utility bill under net metering",
      "Operation without disruption to hotel guests",
      "Continuous performance visibility via monitoring",
    ],
  },
  {
    id: "tanmia-petroleum",
    name: "Tanmia Petroleum Company",
    solution: "Integrated Solar Street Lights",
    solutionShort: "Solar Lighting",
    location: "Egypt",
    sector: "Industrial",
    filterTags: ["Solar Lighting", "Industrial"],
    art: "petroleum",
    image: "/photos/Tanmia-project.webp",
    overview:
      "Integrated solar street lighting for Tanmia Petroleum Company facilities — autonomous, per-pole lighting units securing roads and perimeters without extending grid cabling across the site.",
    challenge:
      "Petroleum facility grounds require dependable lighting across wide areas, where trenching and cabling are costly, disruptive and subject to strict site constraints.",
    desunSolution:
      "DESUN supplied and installed integrated all-in-one solar street lights: panel, battery and LED optics in one fixture per pole. Each unit operates independently, with no trenching and no dependency on the site's electrical infrastructure.",
    details: [
      { k: "Solution", v: "Integrated Solar Street Lights" },
      { k: "Facility type", v: "Petroleum company" },
      { k: "Configuration", v: "All-in-one, per-pole autonomous" },
      { k: "Cabling", v: "None required" },
      { k: "Operation", v: "Automatic dusk-to-dawn" },
    ],
    results: [
      "Site lighting without underground cabling works",
      "Each pole operates independently of the rest",
      "Automatic operation with no manual intervention",
      "Minimal ongoing maintenance footprint",
    ],
  },
  {
    id: "plaza-alobour",
    name: "Plaza Al Obour Hotel",
    solution: "Split-Type Solar Street Lights",
    solutionShort: "Solar Lighting",
    location: "El Obour, Egypt",
    sector: "Commercial",
    filterTags: ["Solar Lighting", "Commercial"],
    art: "split",
    image: "/photos/Plaza-obour-project.webp",
    overview:
      "Split-type solar street lighting across the grounds and access roads of Plaza Al Obour Hotel, chosen for its higher energy yield and convenient component-level maintenance.",
    challenge:
      "Hotel grounds need consistent, welcoming lighting through the night. The client wanted higher yield than integrated fixtures offer, without complicated servicing arrangements.",
    desunSolution:
      "DESUN installed split-type solar street lights with separately mounted, optimally tilted arrays. Panel angle is tuned for maximum yield, and both panel and lamp remain independently accessible for maintenance.",
    details: [
      { k: "Solution", v: "Split-Type Solar Street Lights" },
      { k: "Facility type", v: "Hotel" },
      { k: "Configuration", v: "Separate tilted array + lamp" },
      { k: "Panel mounting", v: "Optimal tilt angle" },
      { k: "Operation", v: "Automatic nightly schedule" },
    ],
    results: [
      "Higher energy yield from optimally tilted arrays",
      "Reliable nightly operation across the grounds",
      "Simple component-level maintenance access",
      "Consistent lighting through operating hours",
    ],
  },
  {
    id: "desun-factory",
    name: "Desun Factory",
    solution: "Off-Grid Solar Power",
    solutionShort: "Off-Grid",
    location: "Egypt",
    sector: "Industrial",
    filterTags: ["Off-Grid", "Industrial"],
    art: "factory",
    image: "/photos/Desun-Factory-project.webp",
    overview:
      "An autonomous off-grid solar system powering Desun Factory operations with lithium storage — engineered for continuous industrial loads independent of grid availability.",
    challenge:
      "Factory operations cannot tolerate power interruptions, and extending grid dependence brings cost and reliability exposure. The system had to carry industrial loads around the clock.",
    desunSolution:
      "DESUN designed an off-grid system pairing PV generation with lithium battery storage and backup sizing matched to the factory's load profile, ensuring autonomous operation with managed reserve capacity.",
    details: [
      { k: "Solution", v: "Off-Grid Solar Power" },
      { k: "Facility type", v: "Factory" },
      { k: "Storage", v: "Lithium battery bank" },
      { k: "Sizing basis", v: "Factory load profile" },
      { k: "Operation", v: "Fully autonomous" },
    ],
    results: [
      "Autonomous power for factory operations",
      "Lithium storage matched to real load profile",
      "No dependency on grid availability",
      "Managed backup capacity for critical loads",
    ],
  },
  {
    id: "nogoum-farm",
    name: "Minya Solar Farm",
    solution: "On-Grid Solar Power",
    solutionShort: "On-Grid",
    location: "Minya, Egypt",
    sector: "Agriculture",
    filterTags: ["On-Grid", "Agriculture"],
    art: "farm",
    image: "/photos/Minya-solar-farm-project.webp",
    overview:
      "A net-metered on-grid solar plant for Nogoum Farm in Minya — converting Upper Egypt's exceptional solar resource into a direct offset for the farm's pumping and operations load.",
    challenge:
      "Agricultural operations in Minya run energy-intensive equipment for long daylight hours. The farm needed a way to turn its greatest environmental constant — sun — into a controlled reduction in operating cost.",
    desunSolution:
      "DESUN engineered a ground-mount, grid-tied PV plant sized against the farm's consumption pattern, with net-metering export of surplus generation and full monitoring connectivity.",
    details: [
      { k: "Solution", v: "On-Grid Solar Power" },
      { k: "Facility type", v: "Agricultural farm" },
      { k: "Configuration", v: "Ground-mount" },
      { k: "Grid interaction", v: "Net-metered" },
      { k: "Monitoring", v: "Connected" },
    ],
    results: [
      "Daytime pumping and operations powered by solar",
      "Surplus exported under net metering",
      "Lower operating costs across seasons",
      "Performance tracked continuously",
    ],
  },

];

/* ------------------------------------------------------------------ */
/* Notifications                                                       */
/* ------------------------------------------------------------------ */

export type AppNotification = {
  id: string;
  kind: "performance" | "maintenance" | "consultation" | "project" | "service";
  title: string;
  body: string;
  time: string;
  group: "Today" | "Earlier";
  unread: boolean;
};

export const NOTIFICATIONS: AppNotification[] = [
  {
    id: "n1",
    kind: "performance",
    title: "System performance update",
    body: "Your monitored system generated 24.8 kWh today. Performance ratio is within the expected range for this time of year.",
    time: "09:12",
    group: "Today",
    unread: true,
  },
  {
    id: "n2",
    kind: "maintenance",
    title: "Maintenance reminder",
    body: "A scheduled preventive cleaning visit is due for your system. Your O&M coordinator will confirm the visit window.",
    time: "08:40",
    group: "Today",
    unread: true,
  },
  {
    id: "n3",
    kind: "service",
    title: "Service alert resolved",
    body: "The inverter communication fault reported yesterday has been resolved. All strings are reporting normally again.",
    time: "07:55",
    group: "Today",
    unread: false,
  },
  {
    id: "n4",
    kind: "consultation",
    title: "Consultation update",
    body: "The DESUN engineering team has reviewed your consultation request and prepared a preliminary system outline.",
    time: "Yesterday",
    group: "Earlier",
    unread: false,
  },
  {
    id: "n5",
    kind: "project",
    title: "Project status",
    body: "Commissioning documentation for your project has been completed and archived. Contact your project engineer for copies.",
    time: "Yesterday",
    group: "Earlier",
    unread: false,
  },
  {
    id: "n6",
    kind: "performance",
    title: "System performance update",
    body: "Yesterday's generation matched the simulated yield expectation. No underperformance detected on any string.",
    time: "Yesterday",
    group: "Earlier",
    unread: false,
  },
  {
    id: "n7",
    kind: "maintenance",
    title: "Maintenance reminder",
    body: "Thermographic inspection is scheduled this month as part of your O&M program. No action is required from you.",
    time: "2 days ago",
    group: "Earlier",
    unread: false,
  },
];

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

export const TIMELINE = [
  {
    year: "2009",
    title: "Founded in Shenzhen",
    body: "DESUN begins as a solar technology manufacturer in Shenzhen, China — building the engineering and manufacturing discipline the company is known for today.",
    facts: ["Shenzhen, China"],
    major: true,
  },
  {
    year: "Manufacturing",
    title: "Scaled production capability",
    body: "A dedicated manufacturing base with the capacity to serve utility, commercial and residential programs worldwide.",
    facts: ["26,000+ m² factory area", "700+ staff", "700 MW+ annual output"],
    major: false,
  },
  {
    year: "Global",
    title: "PV modules shipped worldwide",
    body: "More than one hundred million PV modules supplied to projects across multiple continents.",
    facts: ["100M+ PV modules supplied"],
    major: false,
  },
  {
    year: "Expansion",
    title: "International operations",
    body: "DESUN extends its engineering and supply operations across three continents.",
    facts: ["China", "Malaysia", "Indonesia", "Europe", "America", "UK", "Japan", "Korea", "Middle East", "Africa"],
    major: false,
  },
  {
    year: "2025",
    title: "Egypt operations",
    body: "DESUN Solar Power Egypt is established in El Obour City — bringing engineering-led solar delivery to residential, commercial, industrial and governmental clients across Egypt.",
    facts: ["El Obour City, Qalyubia"],
    major: true,
  },
];

export const WHY_DESUN = [
  { icon: "leaf", title: "Renewable Energy" },
  { icon: "shield", title: "Certified Engineers" },
  { icon: "gauge", title: "High Efficiency" },
  { icon: "monitor", title: "Smart Monitoring" },
  { icon: "wrench", title: "Reliable After Sales" },
  { icon: "sun", title: "Sustainable Future" },
] as const;

/* ------------------------------------------------------------------ */
/* Monitor demo data                                                   */
/* ------------------------------------------------------------------ */

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export type RangeKey = "today" | "7d" | "30d" | "1y";

export type SeriesPoint = { label: string; solar: number; consumption: number; grid: number; battery: number };

const rand = seeded(20250911);

/* Today: hourly 0..23 — calibrated so the daily story matches the
   published demo figures: 24.8 kWh generation, 6.42 kW peak,
   18.6 kWh consumption, 14.2 kg CO2 avoided. */
const SOLAR_RAW = [0, 0, 0, 0, 0, 0, 0.15, 0.45, 1.1, 1.3, 2.4, 4.0, 6.42, 3.88, 2.3, 1.4, 0.8, 0.45, 0.15, 0, 0, 0, 0, 0];
const CONS_RAW = [0.35, 0.3, 0.3, 0.3, 0.35, 0.5, 0.8, 1.0, 1.1, 0.9, 0.8, 0.9, 1.0, 0.9, 0.8, 0.9, 1.0, 1.2, 1.6, 1.8, 1.6, 1.2, 0.7, 0.5];
const K_SOLAR = 24.8 / SOLAR_RAW.reduce((a, b) => a + b, 0);
const K_CONS = 18.6 / CONS_RAW.reduce((a, b) => a + b, 0);

export const TODAY_SERIES: SeriesPoint[] = Array.from({ length: 24 }, (_, h) => {
  const solar = +(SOLAR_RAW[h] * K_SOLAR).toFixed(2);
  const consumption = +(CONS_RAW[h] * K_CONS).toFixed(2);
  const surplus = Math.max(0, solar - consumption);
  const deficit = Math.max(0, consumption - solar);
  const charge = Math.min(surplus * 0.6, 2.6);
  const battery = surplus > 0 ? +charge.toFixed(2) : -Math.min(deficit * 0.7, 3).toFixed(2);
  const grid = surplus > 0 ? -(surplus - charge) : Math.max(0, deficit - Math.min(deficit * 0.7, 3));
  return { label: `${String(h).padStart(2, "0")}`, solar, consumption, grid: +grid.toFixed(2), battery };
});

/* 7 days */
const dayNames = ["Fri", "Sat", "Sun", "Mon", "Tue", "Wed", "Thu"];
export const WEEK_SERIES: SeriesPoint[] = dayNames.map((d) => ({
  label: d,
  solar: +(148 + rand() * 36).toFixed(0),
  consumption: +(110 + rand() * 30).toFixed(0),
  grid: +(18 + rand() * 14).toFixed(0),
  battery: +(8 + rand() * 6).toFixed(0),
}));

/* 30 days */
export const MONTH_SERIES: SeriesPoint[] = Array.from({ length: 30 }, (_, i) => ({
  label: `${i + 1}`,
  solar: +(142 + rand() * 42).toFixed(0),
  consumption: +(108 + rand() * 34).toFixed(0),
  grid: +(16 + rand() * 16).toFixed(0),
  battery: +(7 + rand() * 7).toFixed(0),
}));

/* 12 months */
const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const YEAR_SERIES: SeriesPoint[] = monthNames.map((m, i) => {
  const seasonal = 0.72 + 0.42 * Math.sin(((i - 2) / 12) * Math.PI * 2);
  return {
    label: m,
    solar: +(3800 * seasonal * (0.95 + rand() * 0.1)).toFixed(0),
    consumption: +(3100 + rand() * 400).toFixed(0),
    grid: +(420 + rand() * 220).toFixed(0),
    battery: +(180 + rand() * 120).toFixed(0),
  };
});

export const SERIES_BY_RANGE: Record<RangeKey, SeriesPoint[]> = {
  today: TODAY_SERIES,
  "7d": WEEK_SERIES,
  "30d": MONTH_SERIES,
  "1y": YEAR_SERIES,
};

export const RANGE_LABEL: Record<RangeKey, string> = {
  today: "kW",
  "7d": "kWh",
  "30d": "kWh",
  "1y": "kWh",
};

/* Energy flow demo state */
export type FlowState = {
  pv: number;
  battery: number;      // + charging, - discharging
  home: number;
  grid: number;         // + import, - export
  generator: number;
  soc: number;
};

export function computeFlow(hour: number): FlowState {
  const t = TODAY_SERIES[((hour % 24) + 24) % 24];
  const pv = t.solar;
  const home = t.consumption;
  const surplus = Math.max(0, pv - home);
  const deficit = Math.max(0, home - pv);
  const soc = 82;
  const battery = deficit > 0 ? -Math.min(deficit * 0.7, 3.4) : Math.min(surplus * 0.6, 2.6);
  const batteryCover = deficit > 0 ? Math.min(deficit, Math.abs(battery)) : 0;
  const grid = Math.max(0, +(deficit - batteryCover).toFixed(2));
  const gridExport = deficit === 0 ? +(surplus - Math.min(surplus * 0.6, 2.6)).toFixed(2) : 0;
  return { pv, battery, home, grid: grid > 0 ? grid : -gridExport, generator: 0, soc };
}
