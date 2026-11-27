// Precision-agriculture inventory — transcribed from the operator's supplied
// hardware briefing. Source: operator notes, 2026-11-27. No prices, no brand
// endorsements, no unverifiable specs. `note` carries the caution verbatim-ish.

export type InventoryCategory =
  | "growth" | "water" | "soil" | "rotation" | "computing" | "deployment";

export type InventoryItem = {
  id: string;
  category: InventoryCategory;
  name: string;
  measures: string;
  application: string;
  caution?: string;
  phase: number; // 0 = avoid/unverified, 1-4 = deployment priority from the briefing
};

export const CATEGORY_LABELS: Record<InventoryCategory, string> = {
  growth: "Growth & crop health",
  water: "Water & irrigation",
  soil: "Soil composition & health",
  rotation: "Rotation & field management",
  computing: "Communications & computing",
  deployment: "Deployment priorities",
};

export const INVENTORY: InventoryItem[] = [
  // 1. Growth and crop-health monitoring
  { id: "rgb-camera", category: "growth", name: "RGB field camera", measures: "Leaf color, canopy coverage, visible disease, emergence", application: "Time-lapse growth tracking and visual scouting", phase: 3 },
  { id: "multispectral", category: "growth", name: "Multispectral drone camera", measures: "Red, near-infrared and red-edge reflectance", application: "normalized difference vegetation index and normalized difference red edge crop-health maps; identify stressed areas", caution: "Visual or spectral stress alone cannot reliably identify the underlying cause", phase: 3 },
  { id: "thermal", category: "growth", name: "Thermal infrared camera", measures: "Canopy temperature", application: "Identify possible water stress and irrigation problems", caution: "Possible stress indicator, not a diagnosis", phase: 3 },
  { id: "chlorophyll", category: "growth", name: "Chlorophyll meter", measures: "Relative leaf chlorophyll", application: "Evaluate nitrogen status alongside tissue testing", phase: 3 },
  { id: "par", category: "growth", name: "Photosynthetically active radiation light sensor", measures: "Photosynthetically active radiation", application: "Measure light availability and calculate the daily light integral", phase: 3 },
  { id: "dendrometer", category: "growth", name: "Dendrometer / growth sensor", measures: "Stem diameter or plant elongation", application: "Monitor growth rates and plant response to stress", phase: 3 },
  { id: "weather-station", category: "growth", name: "Weather station", measures: "Air temperature, humidity, rainfall, wind, solar radiation", application: "Track growing conditions, frost risk and evapotranspiration", phase: 2 },
  { id: "leaf-wetness", category: "growth", name: "Leaf-wetness sensor", measures: "Duration of moisture on leaf surfaces", application: "Support disease-risk models", phase: 3 },

  // 2. Water and irrigation monitoring
  { id: "tdr", category: "water", name: "TDR soil-moisture probe", measures: "Volumetric water content", application: "Root-zone moisture and irrigation scheduling", caution: "Install at multiple root-zone depths and representative field locations; calibration and soil texture matter", phase: 2 },
  { id: "capacitance", category: "water", name: "Capacitance / FDR probe", measures: "Soil moisture and temperature", application: "Continuous moisture monitoring at multiple depths", phase: 2 },
  { id: "tensiometer", category: "water", name: "Tensiometer", measures: "Soil-water tension", application: "Determine how difficult it is for roots to extract water", phase: 2 },
  { id: "granular-matrix", category: "water", name: "Granular-matrix sensor", measures: "Soil matric potential", application: "Lower-cost irrigation monitoring", phase: 2 },
  { id: "flow-meter", category: "water", name: "Flow meter", measures: "Water volume and flow rate", application: "Detect leaks, blocked lines and excessive water use", phase: 2 },
  { id: "pressure", category: "water", name: "Pressure transducer", measures: "Irrigation line pressure", application: "Identify pump, valve and distribution problems", phase: 2 },
  { id: "tank-level", category: "water", name: "Tank or pond level sensor", measures: "Water level", application: "Track storage capacity and supply", phase: 2 },
  { id: "rain-gauge", category: "water", name: "Rain gauge", measures: "Rainfall amount and intensity", application: "Adjust irrigation schedules", phase: 2 },
  { id: "water-quality", category: "water", name: "Water-quality meter", measures: "potential of hydrogen, electrical conductivity, and temperature", application: "Monitor irrigation-water suitability and salinity", phase: 2 },
  { id: "valve-controller", category: "water", name: "Automated valve and pump controller", measures: "Flow and irrigation state", application: "Enable controlled irrigation based on sensor readings", caution: "Add alerts before enabling automated irrigation; keep fail-safe manual overrides", phase: 4 },

  // 3. Soil composition and health analysis
  { id: "sampling-probe", category: "soil", name: "Soil sampling probe and auger", measures: "Georeferenced samples by depth", application: "Establish consistent sampling locations", phase: 1 },
  { id: "lab-fertility", category: "soil", name: "Laboratory fertility analysis", measures: "pH, P, K, Ca, Mg and micronutrients", application: "Fertility planning and amendment decisions", phase: 1 },
  { id: "organic-matter", category: "soil", name: "Soil organic matter test", measures: "Organic matter and organic carbon", application: "Track long-term soil condition", phase: 1 },
  { id: "ec-meter", category: "soil", name: "EC meter", measures: "Electrical conductivity", application: "Identify salinity and spatial variability", caution: "EC is NOT a direct measurement of N/P/K", phase: 1 },
  { id: "texture", category: "soil", name: "Soil texture analysis", measures: "Sand, silt and clay proportions", application: "Estimate water retention and management zones", phase: 1 },
  { id: "cec", category: "soil", name: "Cation exchange capacity test", measures: "Cation exchange capacity", application: "Understand nutrient-retention characteristics", phase: 1 },
  { id: "penetrometer", category: "soil", name: "Penetrometer", measures: "Soil penetration resistance", application: "Identify compaction layers", phase: 1 },
  { id: "bulk-density", category: "soil", name: "Bulk-density core sampler", measures: "Soil density", application: "Assess compaction and porosity", phase: 1 },
  { id: "infiltration", category: "soil", name: "Infiltration ring", measures: "Water infiltration rate", application: "Evaluate runoff and irrigation behavior", phase: 1 },
  { id: "respiration", category: "soil", name: "Soil respiration / biological test", measures: "Microbial activity indicators", application: "Assess biological soil health", phase: 1 },
  { id: "em-mapper", category: "soil", name: "EM conductivity mapper", measures: "Apparent soil electrical conductivity", application: "Map variability and target soil sampling", phase: 3 },
  { id: "npk-probe", category: "soil", name: "Inexpensive electronic NPK probe", measures: "Claimed nitrogen, phosphorus, and potassium", application: "Not a lab substitute", caution: "Should NOT replace laboratory testing unless accuracy is independently validated for your soil conditions", phase: 0 },

  // 4. Crop rotation and field management (data capabilities, not sensors)
  { id: "gps-mapping", category: "rotation", name: "Global Positioning System and Global Navigation Satellite System field mapping", measures: "Field boundaries, management zones, sample locations", application: "Georeferenced field record", phase: 1 },
  { id: "gis", category: "rotation", name: "Geographic information system platform", measures: "Soil types, drainage, crop history, yield variability", application: "Layered field analysis", phase: 1 },
  { id: "crop-history", category: "rotation", name: "Crop-history database", measures: "Crop species, planting/harvest dates, rotation sequences", application: "Rotation planning", phase: 1 },
  { id: "yield-monitor", category: "rotation", name: "Yield monitor", measures: "Geographically referenced yield and moisture data", application: "Yield variability analysis", phase: 3 },
  { id: "soil-db", category: "rotation", name: "Soil-test database", measures: "Nutrient and organic-matter trends between seasons", application: "Compare seasons", phase: 1 },
  { id: "scouting", category: "rotation", name: "Pest and disease scouting", measures: "Disease pressure, weeds, pest observations", application: "Rotation and management input", phase: 2 },
  { id: "rotation-planner", category: "rotation", name: "Rotation planning software", measures: "Crop-family intervals, cover crops, nutrient requirements", application: "Select the next crop with evidence", phase: 2 },
  { id: "gdd-model", category: "rotation", name: "Weather and growing-degree-day model", measures: "Planting windows and crop development", application: "Already in Green Thumb's 7-day outlook", phase: 2 },
  { id: "variable-rate", category: "rotation", name: "Variable-rate prescription system", measures: "Management zones to application maps", application: "Precision application", caution: "Only after zones and soil baselines are established", phase: 4 },

  // 5. Communications and computing
  { id: "lorawan", category: "computing", name: "Long Range Wide Area Network gateway or cellular modem", measures: "Remote field connectivity", application: "Field sensor backhaul", phase: 2 },
  { id: "logger", category: "computing", name: "Industrial data logger (SDI-12, Modbus, and RS-485)", measures: "Multi-protocol sensor logging", application: "Reliable field data capture", phase: 2 },
  { id: "solar", category: "computing", name: "Solar panels, batteries, charge controllers, weatherproof enclosures", measures: "Off-grid power", application: "Remote field operation", phase: 2 },
  { id: "tablet", category: "computing", name: "GPS-enabled field tablet and handheld sampling equipment", measures: "Field data entry and geolocation", application: "Scouting and sampling", phase: 1 },
  { id: "server", category: "computing", name: "Local server or cloud database with backup and offline buffering", measures: "Central data store", application: "Analysis, alerts, controlled irrigation", caution: "Green Thumb is local-first — a server here is the operator's own, not a vendor account", phase: 2 },

  // 6. Deployment priorities — the pilot recipe, represented as items
  { id: "pilot-zones", category: "deployment", name: "2–3 representative management zones", measures: "Baseline mapping", application: "Start here before buying hardware", phase: 1 },
  { id: "pilot-depths", category: "deployment", name: "Moisture sensors at two root-zone depths per zone", measures: "Root-zone profile", application: "Validate readings against manual measurements", phase: 2 },
  { id: "pilot-weather", category: "deployment", name: "One weather station", measures: "Microclimate", application: "Frost risk and water balance", phase: 2 },
  { id: "pilot-flow", category: "deployment", name: "One flow meter per irrigation zone", measures: "Water use", application: "Leak and overuse detection", phase: 2 },
  { id: "pilot-baseline", category: "deployment", name: "Soil laboratory baseline", measures: "Chemical, physical, biological indicators", application: "Collect before installing permanent sensors", phase: 1 },
];

export const PHASE_LABELS: Record<number, string> = {
  0: "Avoid / unverified",
  1: "1 · Establish baseline",
  2: "2 · Monitor water first",
  3: "3 · Add crop imaging",
  4: "4 · Integrate & automate",
};

export function filterInventory(category: InventoryCategory | "all", phase: number | "all"): InventoryItem[] {
  return INVENTORY.filter((i) =>
    (category === "all" || i.category === category) && (phase === "all" || i.phase === phase)
  );
}

export function inventoryStats() {
  const byCategory = Object.keys(CATEGORY_LABELS).map((c) => ({
    category: c as InventoryCategory,
    count: INVENTORY.filter((i) => i.category === c).length,
  }));
  return { total: INVENTORY.length, byCategory };
}
