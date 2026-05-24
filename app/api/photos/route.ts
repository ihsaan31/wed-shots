import { NextResponse } from "next/server";
import { createSupabaseAdmin, photoToPublic, type PhotoRow } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = createSupabaseAdmin();
  const { data, error } = await supabase
    .from("photos")
    .select("id, storage_path, guest_name, caption, is_hidden, created_at")
    .eq("is_hidden", false)
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    photos: (data as PhotoRow[]).map(photoToPublic)
  });
}
