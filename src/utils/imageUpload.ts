export interface CompressImageOptions {
  maxWidth: number;
  maxHeight: number;
  maxLengthChars: number;
}

const ALLOWED_IMAGE_MIME = /^image\/(jpeg|jpg|png|webp)$/i;
const MAX_RAW_FILE_BYTES = 12 * 1024 * 1024; // 12 MB input guard

export function isValidImageDataUrl(value: string | undefined | null): boolean {
  if (!value) return false;
  return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value);
}

export async function compressImageFileToDataUrl(
  file: File,
  options: CompressImageOptions,
): Promise<string> {
  if (!ALLOWED_IMAGE_MIME.test(file.type)) {
    throw new Error('Please upload a JPG, PNG, or WebP photo.');
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('Photo file is too large (maximum 12 MB).');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image.'));
      el.src = objectUrl;
    });

    const scale = Math.min(
      1,
      options.maxWidth / Math.max(1, img.width),
      options.maxHeight / Math.max(1, img.height),
    );
    const targetWidth = Math.max(1, Math.round(img.width * scale));
    const targetHeight = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Image processing is not supported in this browser.');
    }
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const qualities = [0.8, 0.65, 0.5, 0.38];
    for (const q of qualities) {
      const dataUrl = canvas.toDataURL('image/jpeg', q);
      if (dataUrl.length <= options.maxLengthChars) {
        return dataUrl;
      }
    }

    // Final smaller pass if photo is unusually complex
    const fallbackCanvas = document.createElement('canvas');
    fallbackCanvas.width = Math.max(1, Math.round(targetWidth * 0.65));
    fallbackCanvas.height = Math.max(1, Math.round(targetHeight * 0.65));
    const fallbackCtx = fallbackCanvas.getContext('2d');
    if (fallbackCtx) {
      fallbackCtx.drawImage(img, 0, 0, fallbackCanvas.width, fallbackCanvas.height);
      const smaller = fallbackCanvas.toDataURL('image/jpeg', 0.45);
      if (smaller.length <= options.maxLengthChars) {
        return smaller;
      }
    }

    throw new Error('Compressed photo is still too large. Please pick a simpler image.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
