import { NextResponse } from "next/server";
import { ADMIN_COOKIE, adminToken, isAdminPin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const { pin } = (await request.json()) as { pin?: string };

  if (!pin || !isAdminPin(pin)) {
    return NextResponse.json({ error: "PIN salah." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, adminToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24
  });

  return response;
}
