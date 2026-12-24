/*
  Turns the image file the admin picked into a small logo, ready to save.
  The browser shrinks it to at most 256 × 256 pixels (keeping its shape),
  so a big photo from a phone becomes a light PNG of a few kilobytes.
*/

/** Files the admin may pick. SVG is left out: it can carry code. */
export const LOGO_FILE_TYPES = ["image/png", "image/jpeg", "image/webp"];

/** Bigger files are refused before even opening them. */
export const LOGO_MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

const LOGO_MAX_SIDE = 256;

/** Why a file can't be used, as a translation key; null = it's fine. */
export function checkLogoFile(
  file: File,
): "settings.logo.wrongType" | "settings.logo.tooBig" | null {
  if (!LOGO_FILE_TYPES.includes(file.type)) return "settings.logo.wrongType";
  if (file.size > LOGO_MAX_FILE_BYTES) return "settings.logo.tooBig";
  return null;
}

/** Loads the file as an <img>, so it can be drawn on a canvas. */
function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("This image could not be opened."));
    };
    image.src = url;
  });
}

/** The picked file, shrunk and saved as a PNG "data URL" (an image as text). */
export async function prepareLogo(file: File): Promise<string> {
  const image = await loadImage(file);
  const scale = Math.min(
    1,
    LOGO_MAX_SIDE / Math.max(image.width, image.height),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/png");
}
