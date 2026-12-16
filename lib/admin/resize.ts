// Browser-only helper shared by the admin photo uploads.

const MAX_SIDE = 1600;

/** Resizes a photo in the browser so uploads are small and pages load fast. */
export async function resizePhoto(file: File, maxSide = MAX_SIDE): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const encode = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85));
  const webp = await encode("image/webp");
  // Safari cannot encode WebP and returns PNG instead; use JPEG there
  if (webp && webp.type === "image/webp") return webp;
  return (await encode("image/jpeg"))!;
}
