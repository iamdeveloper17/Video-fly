import { MagicHourProvider } from "./magic-hour";

export function getVideoProvider() {
  const apiKey = process.env.MAGIC_HOUR_API_KEY;
  if (!apiKey) {
    throw new Error("MAGIC_HOUR_API_KEY is not set in .env.local");
  }
  return new MagicHourProvider(apiKey);
}