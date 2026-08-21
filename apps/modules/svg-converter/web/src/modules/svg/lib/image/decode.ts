import { ACCEPTED_MIME_TYPES, MAX_DIMENSION_PX, MAX_FILE_SIZE_BYTES, isAcceptedMimeType } from './limits';

export type ImageValidationError = 'type' | 'size' | 'decode';

export class ImageValidationException extends Error {
  readonly reason: ImageValidationError;

  constructor(reason: ImageValidationError) {
    super(`Image validation failed: ${reason}`);
    this.reason = reason;
  }
}

export function validateFile(file: File): void {
  if (!isAcceptedMimeType(file.type)) {
    throw new ImageValidationException('type');
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new ImageValidationException('size');
  }
}

// Downscales in-place (via canvas) if the image exceeds MAX_DIMENSION_PX on
// either axis, so tracing never has to chew through more pixels than a
// reasonable print/screen use case needs. Keeps aspect ratio.
export async function decodeAndNormalize(file: File): Promise<ImageData> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new ImageValidationException('decode');
  }

  const scale = Math.min(1, MAX_DIMENSION_PX / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new ImageValidationException('decode');
  }

  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return ctx.getImageData(0, 0, width, height);
}

export { ACCEPTED_MIME_TYPES, MAX_DIMENSION_PX, MAX_FILE_SIZE_BYTES };
