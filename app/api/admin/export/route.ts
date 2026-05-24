import JSZip from "jszip";
import { NextResponse } from "next/server";
import { hasAdminSession } from "@/lib/admin-auth";
import { PHOTO_BUCKET, createSupabaseAdmin, type PhotoRow } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!hasAdminSession()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createSupabaseAdmin();
  const { data, error } = await supabase
    .from("photos")
    .select("id, storage_path, guest_name, caption, is_hidden, created_at")
    .eq("is_hidden", false)
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const zip = new JSZip();
  const manifest = [];

  for (const [index, photo] of (data as PhotoRow[]).entries()) {
    const download = await supabase.storage.from(PHOTO_BUCKET).download(photo.storage_path);

    if (download.error) {
      continue;
    }

    const arrayBuffer = await download.data.arrayBuffer();
    const extension = photo.storage_path.split(".").pop() || "jpg";
    const number = String(index + 1).padStart(4, "0");
    const filename = `${number}-${photo.id}.${extension}`;

    zip.file(filename, arrayBuffer);
    manifest.push({
      filename,
      guestName: photo.guest_name,
      caption: photo.caption,
      createdAt: photo.created_at
    });
  }

  zip.file("manifest.json", JSON.stringify(manifest, null, 2));
  const content = await zip.generateAsync({ type: "nodebuffer" });
  const body = content.buffer.slice(content.byteOffset, content.byteOffset + content.byteLength) as ArrayBuffer;

  return new Response(body, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="wedding-shots.zip"'
    }
  });
}
