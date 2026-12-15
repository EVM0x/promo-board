
/** Server-side settings. Keys are read from env vars only and never sent to the browser. */
export const config = {
  thesysKey: process.env.THESYS_API_KEY || "",
  gatewayBaseUrl: (process.env.OPENUI_GATEWAY_URL || "https://api.thesys.dev/v1").replace(/\/+$/, ""),
  /** Model that writes the OpenUI Lang board. Any id from https://www.openui.com/cloud/gateway/models */
  model: process.env.OPENUI_MODEL || "google/gemini-4-hydrogen-free",
  /** Model that runs the Monid research agent. It must support tool calling. */
  researchModel: process.env.RESEARCH_MODEL || process.env.OPENUI_MODEL || "google/gemini-4-hydrogen-free",
  monidKey: process.env.MONID_API_KEY || "",
  monidBaseUrl: (process.env.MONID_API_BASE_URL || "https://api.monid.ai").replace(/\/+$/, ""),
  /** Hard cap on paid Monid runs per research, so a loop can never drain the wallet. */
  monidMaxRuns: Math.max(1, Number(process.env.MONID_MAX_RUNS || 6)),
  /** Force demo mode even when keys are set (handy for recording). */
  forceDemo: process.env.DEMO_MODE === "1" || process.env.DEMO_MODE === "true",
};

export const liveGeneration = () => !config.forceDemo && Boolean(config.thesysKey);
export const liveResearch = () => liveGeneration() && Boolean(config.monidKey);
