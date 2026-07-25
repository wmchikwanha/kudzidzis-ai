// Single source of AI endpoint configuration.
// Swap AI_MODE to "local" when routing to an on-prem model server. Components
// never read this file directly — only src/lib/aiProvider.ts does.
export const AI_CONFIG = {
  mode: (import.meta.env.VITE_AI_MODE as "stub" | "cloud" | "local") ?? "stub",
  endpoint: import.meta.env.VITE_AI_ENDPOINT ?? "",
  model: "google/gemini-3.6-flash",
};

export const SAMPLE_TAG = "[SAMPLE OUTPUT — AI wiring pending]";