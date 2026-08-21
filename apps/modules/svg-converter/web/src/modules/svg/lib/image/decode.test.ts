import { describe, it, expect } from 'vitest';
import { validateFile, ImageValidationException } from './decode';
import { MAX_FILE_SIZE_BYTES } from './limits';

function makeFile(name: string, type: string, sizeBytes: number): File {
  const blob = new Blob([new Uint8Array(sizeBytes)], { type });
  return new File([blob], name, { type });
}

describe('validateFile', () => {
  it('accepts a PNG under the size limit', () => {
    const file = makeFile('logo.png', 'image/png', 1024);
    expect(() => validateFile(file)).not.toThrow();
  });

  it('accepts a JPEG under the size limit', () => {
    const file = makeFile('photo.jpg', 'image/jpeg', 1024);
    expect(() => validateFile(file)).not.toThrow();
  });

  it('rejects unsupported MIME types', () => {
    const file = makeFile('vector.svg', 'image/svg+xml', 1024);
    expect(() => validateFile(file)).toThrow(ImageValidationException);
    try {
      validateFile(file);
    } catch (e) {
      expect((e as ImageValidationException).reason).toBe('type');
    }
  });

  it('rejects files over the size limit', () => {
    const file = makeFile('huge.png', 'image/png', MAX_FILE_SIZE_BYTES + 1);
    expect(() => validateFile(file)).toThrow(ImageValidationException);
    try {
      validateFile(file);
    } catch (e) {
      expect((e as ImageValidationException).reason).toBe('size');
    }
  });
});
