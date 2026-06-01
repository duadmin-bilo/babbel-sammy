import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "de.sammysapp.sprich",
  appName: "Sammys App",
  webDir: "dist",
  server: {
    androidScheme: "https",
  },
};

export default config;
