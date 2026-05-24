import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { PHOTO_BUCKET, createSupabaseAdmin, photoToPublic, type PhotoRow } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

function cleanText(value: FormDataEntryValue | null, maxLength: number) {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, maxLength) : null;
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("photo");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Pilih foto dulu." }, { status: 400 });
  }

  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "File harus berupa gambar." }, { status: 400 });
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "Foto terlalu besar. Coba pilih foto lain." }, { status: 400 });
  }

  const supabase = createSupabaseAdmin();
  const extension = file.type === "image/png" ? "png" : "jpg";
  const storagePath = `photos/${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${extension}`;
  const bytes = Buffer.from(await file.arrayBuffer());

  const upload = await supabase.storage.from(PHOTO_BUCKET).upload(storagePath, bytes, {
    contentType: file.type,
    cacheControl: "31536000",
    upsert: false
  });

  if (upload.error) {
    return NextResponse.json({ error: upload.error.message }, { status: 500 });
  }

  const insert = await supabase
    .from("photos")
    .insert({
      storage_path: storagePath,
      guest_name: cleanText(formData.get("guestName"), 80),
      caption: cleanText(formData.get("caption"), 180)
    })
    .select("id, storage_path, guest_name, caption, is_hidden, created_at")
    .single();

  if (insert.error) {
    await supabase.storage.from(PHOTO_BUCKET).remove([storagePath]);
    return NextResponse.json({ error: insert.error.message }, { status: 500 });
  }

  return NextResponse.json({ photo: photoToPublic(insert.data as PhotoRow) }, { status: 201 });
}
