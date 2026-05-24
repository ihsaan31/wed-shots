import { createClient } from "@supabase/supabase-js";
import { getRequiredEnv } from "./env";

export const PHOTO_BUCKET = "wedding-photos";

export type PhotoRow = {
  id: string;
  storage_path: string;
  guest_name: string | null;
  caption: string | null;
  is_hidden: boolean;
  created_at: string;
};

export type PublicPhoto = {
  id: string;
  imageUrl: string;
  guestName?: string;
  caption?: string;
  createdAt: string;
};

export function createSupabaseAdmin() {
  return createClient(
    getRequiredEnv("NEXT_PUBLIC_SUPABASE_URL"),
    getRequiredEnv("SUPABASE_SERVICE_ROLE_KEY"),
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    }
  );
}

export function photoToPublic(row: PhotoRow): PublicPhoto {
  const supabaseUrl = getRequiredEnv("NEXT_PUBLIC_SUPABASE_URL");
  const imageUrl = `${supabaseUrl}/storage/v1/object/public/${PHOTO_BUCKET}/${row.storage_path}`;

  return {
    id: row.id,
    imageUrl,
    guestName: row.guest_name || undefined,
    caption: row.caption || undefined,
    createdAt: row.created_at
  };
}
