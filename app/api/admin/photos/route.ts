import { NextResponse } from "next/server";
import { hasAdminSession } from "@/lib/admin-auth";
import { createSupabaseAdmin, photoToPublic, type PhotoRow } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!hasAdminSession()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createSupabaseAdmin();
  const { data, error } = await supabase
    .from("photos")
    .select("id, storage_path, guest_name, caption, is_hidden, created_at")
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    photos: (data as PhotoRow[]).map((row) => ({
      ...photoToPublic(row),
      isHidden: row.is_hidden
    }))
  });
}
