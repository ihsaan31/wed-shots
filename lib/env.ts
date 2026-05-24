export function getRequiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value;
}

export const eventConfig = {
  eventName: process.env.EVENT_NAME || "Wedding Shots",
  coupleNames: process.env.COUPLE_NAMES || "Our Wedding"
};
