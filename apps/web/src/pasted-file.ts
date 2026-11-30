const imageExtensions: Readonly<Record<string, string>> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/svg+xml": "svg",
};

export const PASTED_TEXT_ATTACHMENT_MIN_LENGTH = 4096;
export const PASTED_TEXT_FILENAME = "pasted-text.txt";

export function namePastedImage(file: File): File {
  if (file.name || !file.type.startsWith("image/")) return file;
  const extension = imageExtensions[file.type];
  return new File([file], extension ? `pasted-image.${extension}` : "pasted-image", {
    type: file.type,
    lastModified: file.lastModified,
  });
}

export function pastedTextFile(
  text: string,
  threshold = PASTED_TEXT_ATTACHMENT_MIN_LENGTH,
): File | undefined {
  if (threshold === 0 || text.length < threshold) return undefined;
  return new File([text], PASTED_TEXT_FILENAME, { type: "text/plain" });
}
