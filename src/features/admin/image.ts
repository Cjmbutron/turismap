// Optimiza una foto en el navegador antes de subirla: corrige la orientación,
// reduce el lado mayor y la convierte a WebP. Una foto de celular (5–10 MB)
// queda en unos 150–400 KB, y no choca con el límite de 5 MB del almacenamiento.
export const MAX_SIDE = 1600;
const MAX_INPUT = 25 * 1024 * 1024;
const MAX_OUTPUT = 5 * 1024 * 1024;

export type Optimized = { blob: Blob; width: number; height: number; ext: "webp" | "jpg" };

const toBlob = (c: HTMLCanvasElement, type: string, q: number) =>
  new Promise<Blob | null>((res) => c.toBlob(res, type, q));

export async function optimizeImage(file: File, maxSide = MAX_SIDE): Promise<Optimized> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("Formato no admitido. Usa JPG, PNG o WebP (las fotos HEIC del iPhone deben exportarse como JPG).");
  if (file.size > MAX_INPUT) throw new Error("La foto pesa más de 25 MB.");
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new Error("No se pudo leer la imagen. Puede estar dañada.");
  });
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const width = Math.round(bmp.width * scale), height = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Tu navegador no pudo procesar la imagen.");
  ctx.drawImage(bmp, 0, 0, width, height);
  bmp.close();

  let blob = await toBlob(canvas, "image/webp", 0.82);
  let ext: "webp" | "jpg" = "webp";
  if (!blob || blob.type !== "image/webp") { blob = await toBlob(canvas, "image/jpeg", 0.85); ext = "jpg"; }
  if (!blob) throw new Error("No se pudo comprimir la imagen.");
  if (blob.size > MAX_OUTPUT) throw new Error("La foto sigue pesando más de 5 MB tras optimizarla. Prueba con otra.");
  return { blob, width, height, ext };
}
