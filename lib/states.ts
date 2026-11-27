// 50 states + DC — no invented crop data. Each entry carries a VERIFIED public
// USDA NASS state statistics page (HTTP 200 checked 2026-11-27). State-specific
// planting figures are only shown for Texas, the one dataset actually sourced.

export type StateInfo = {
  code: string;
  name: string;
  nassUrl: string;
  hasLocalDataset: boolean;
};

const NASS = "https://www.nass.usda.gov/Statistics_by_State";

const RAW: Array<[string, string]> = [
  ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"],
  ["CA", "California"], ["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"],
  ["FL", "Florida"], ["GA", "Georgia"], ["HI", "Hawaii"], ["ID", "Idaho"],
  ["IL", "Illinois"], ["IN", "Indiana"], ["IA", "Iowa"], ["KS", "Kansas"],
  ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"], ["MD", "Maryland"],
  ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"], ["MS", "Mississippi"],
  ["MO", "Missouri"], ["MT", "Montana"], ["NE", "Nebraska"], ["NV", "Nevada"],
  ["NH", "New Hampshire"], ["NJ", "New Jersey"], ["NM", "New Mexico"], ["NY", "New York"],
  ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"], ["OK", "Oklahoma"],
  ["OR", "Oregon"], ["PA", "Pennsylvania"], ["RI", "Rhode Island"], ["SC", "South Carolina"],
  ["SD", "South Dakota"], ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"],
  ["VT", "Vermont"], ["VA", "Virginia"], ["WA", "Washington"], ["WV", "West Virginia"],
  ["WI", "Wisconsin"], ["WY", "Wyoming"],
];

export const STATES: StateInfo[] = [...RAW].sort((a, b) => a[0].localeCompare(b[0])).map(([code, name]) => ({
  code,
  name,
  nassUrl: `${NASS}/${name.replace(/ /g, "_")}/index.php`,
  hasLocalDataset: code === "TX",
}));

export const STATE_BY_CODE: Record<string, StateInfo> = Object.fromEntries(
  STATES.map((s) => [s.code, s]),
);

export function findStateByName(name: string): StateInfo | undefined {
  const key = name.trim().toLowerCase();
  return STATES.find((s) => s.name.toLowerCase() === key);
}

// Approximate state-center coordinates for the selector fallback when no ZIP
// is given. These are NOT farm locations — clearly labelled as a map center.
export const STATE_CENTERS: Record<string, { latitude: number; longitude: number }> = {
  AL: { latitude: 32.8, longitude: -86.8 }, AK: { latitude: 64.0, longitude: -152.0 },
  AZ: { latitude: 34.3, longitude: -111.1 }, AR: { latitude: 34.8, longitude: -92.2 },
  CA: { latitude: 37.2, longitude: -119.4 }, CO: { latitude: 39.0, longitude: -105.5 },
  CT: { latitude: 41.6, longitude: -72.7 }, DE: { latitude: 39.0, longitude: -75.5 },
  FL: { latitude: 27.7, longitude: -81.7 }, GA: { latitude: 32.6, longitude: -83.4 },
  HI: { latitude: 19.9, longitude: -155.6 }, ID: { latitude: 44.4, longitude: -114.7 },
  IL: { latitude: 40.0, longitude: -89.0 }, IN: { latitude: 40.3, longitude: -86.3 },
  IA: { latitude: 42.0, longitude: -93.2 }, KS: { latitude: 38.5, longitude: -98.4 },
  KY: { latitude: 37.8, longitude: -85.6 }, LA: { latitude: 31.1, longitude: -92.0 },
  ME: { latitude: 45.4, longitude: -69.2 }, MD: { latitude: 39.0, longitude: -76.8 },
  MA: { latitude: 42.4, longitude: -71.4 }, MI: { latitude: 44.3, longitude: -85.6 },
  MN: { latitude: 46.0, longitude: -94.3 }, MS: { latitude: 32.4, longitude: -89.4 },
  MO: { latitude: 37.8, longitude: -92.2 }, MT: { latitude: 47.0, longitude: -110.4 },
  NE: { latitude: 41.5, longitude: -99.8 }, NV: { latitude: 39.3, longitude: -116.6 },
  NH: { latitude: 43.2, longitude: -71.6 }, NJ: { latitude: 40.2, longitude: -74.7 },
  NM: { latitude: 34.5, longitude: -105.9 }, NY: { latitude: 42.2, longitude: -74.7 },
  NC: { latitude: 35.8, longitude: -79.0 }, ND: { latitude: 47.5, longitude: -101.0 },
  OH: { latitude: 40.4, longitude: -82.9 }, OK: { latitude: 35.5, longitude: -97.5 },
  OR: { latitude: 43.9, longitude: -120.6 }, PA: { latitude: 41.2, longitude: -77.2 },
  RI: { latitude: 41.7, longitude: -71.6 }, SC: { latitude: 33.8, longitude: -81.2 },
  SD: { latitude: 44.4, longitude: -100.2 }, TN: { latitude: 35.5, longitude: -86.6 },
  TX: { latitude: 31.0, longitude: -99.9 }, UT: { latitude: 39.3, longitude: -111.1 },
  VT: { latitude: 44.6, longitude: -72.6 }, VA: { latitude: 37.4, longitude: -78.7 },
  WA: { latitude: 47.4, longitude: -120.7 }, WV: { latitude: 38.6, longitude: -80.6 },
  WI: { latitude: 43.8, longitude: -88.8 }, WY: { latitude: 43.0, longitude: -107.5 },
};
