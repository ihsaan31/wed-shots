const MAX_EDGE = 1800;
const JPEG_QUALITY = 0.82;

export async function compressImage(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Browser tidak mendukung kompresi gambar.");
  }

  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY);
  });

  if (!blob) {
    throw new Error("Gagal mengompres gambar.");
  }

  const fallbackName = file.name.replace(/\.[^.]+$/, "") || "wedding-photo";
  return new File([blob], `${fallbackName}.jpg`, { type: "image/jpeg" });
}
