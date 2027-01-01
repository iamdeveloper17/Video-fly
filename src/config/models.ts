export const MODELS = {
  sora2: { id: "sora-2", name: "Sora 2", provider: "magic-hour" },
  veo31: { id: "veo-3.1", name: "Veo 3.1", provider: "magic-hour" },
  seedance: { id: "seedance", name: "Seedance", provider: "magic-hour" },
} as const;

export type ModelId = keyof typeof MODELS;