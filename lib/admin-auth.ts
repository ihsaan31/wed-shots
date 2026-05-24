import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { getRequiredEnv } from "./env";

export const ADMIN_COOKIE = "wedding_admin_session";

function secret() {
  return getRequiredEnv("SUPABASE_SERVICE_ROLE_KEY");
}

export function adminToken() {
  return createHmac("sha256", secret()).update("wedding-admin").digest("hex");
}

export function isAdminPin(pin: string) {
  const configuredPin = getRequiredEnv("ADMIN_PIN");
  const left = Buffer.from(pin);
  const right = Buffer.from(configuredPin);

  return left.length === right.length && timingSafeEqual(left, right);
}

export function hasAdminSession() {
  const value = cookies().get(ADMIN_COOKIE)?.value;
  const expected = adminToken();

  if (!value || value.length !== expected.length) {
    return false;
  }

  return timingSafeEqual(Buffer.from(value), Buffer.from(expected));
}
