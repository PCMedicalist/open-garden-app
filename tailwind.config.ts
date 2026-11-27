import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        /* PCMedicalist Brand Colors - v1.0 (2026-06-01) */
        brand: {
          /* Primary Blues */
          "diagnostic": "#00CFFF", /* Bright Cyan - Primary accent */
          "neural": "#12B5FF",     /* Light Blue - Secondary accent */
          "system": "#0A7CFF",     /* Standard Blue - Tertiary accent */
          
          /* Purple Accents */
          "cyber": "#7A5CFF",      /* Vibrant Purple - Tertiary action */
          "accent": "#5E47E6",     /* Deep Purple - Hover/focus states */
          
          /* Neutrals & Grays */
          "void": "#05070B",       /* Void Black - Hero backgrounds */
          "deep": "#0A0F17",       /* Deep Space - Secondary backgrounds */
          "graphite": "#121821",   /* Graphite Dark - Tertiary backgrounds */
          "steel": "#102433",      /* Steel Gray - Borders & dividers */
          "chrome": "#AABAC3",     /* Chrome Silver - Disabled text */
          "platinum": "#E6EDF7",   /* Platinum White - Primary text on dark */
          
          /* Legacy mappings for backward compatibility */
          "bg": "#05070B",         /* Void Black */
          "cyan": "#00CFFF",       /* Diagnostic Blue */
          "purple": "#7A5CFF",     /* Cyber Purple */
          "text": "#E6EDF7",       /* Platinum White */
        },
      },
      fontFamily: {
        /* PCMedicalist Typography System */
        "display": ["Space Grotesk", "system-ui", "-apple-system", "sans-serif"],
        "body": ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica", "Arial", "sans-serif"],
        "mono": ["JetBrains Mono", "Courier New", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
