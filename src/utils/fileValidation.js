export const SUPPORTED_EXTENSIONS = [".png", ".jpg", ".jpeg", ".svg", ".webp", ".pdf"];

export const SUPPORTED_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/svg+xml",
  "image/webp",
  "application/pdf",
];

export const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB
export const MAX_IMAGE_DIMENSION = 4096;

export function validateLogoFile(file) {
  if (!file) {
    return { valid: false, error: "No file selected." };
  }

  const fileName = (file.name || "").toLowerCase();
  const hasSupportedExt = SUPPORTED_EXTENSIONS.some((ext) => fileName.endsWith(ext));
  const hasSupportedMime = SUPPORTED_MIME_TYPES.includes(file.type);

  if (!hasSupportedExt && !hasSupportedMime) {
    return {
      valid: false,
      error: `Unsupported format. Please upload PNG, JPG, JPEG, SVG, WebP, or PDF.`,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Max allowed size is 15 MB.`,
    };
  }

  return { valid: true, error: null };
}
