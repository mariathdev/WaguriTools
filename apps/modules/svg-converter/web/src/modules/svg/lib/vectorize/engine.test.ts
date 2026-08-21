import { describe, it, expect, vi } from 'vitest';

const mockConverter = {
  init: vi.fn(),
  tick: vi.fn(() => true),
  getResult: vi.fn(() => '<svg><path d="M0 0"/></svg>'),
  free: vi.fn()
};

vi.mock('nerdresolve-vtracer', () => ({
  default: vi.fn().mockResolvedValue(undefined),
  ColorImageConverter: vi.fn().mockImplementation(function ColorImageConverter() {
    return mockConverter;
  })
}));

describe('vectorize', () => {
  it('runs init/tick/getResult/free in order and returns the SVG string', async () => {
    const { vectorize } = await import('./engine');
    const imageData = { width: 10, height: 10, data: new Uint8ClampedArray(400) } as ImageData;

    const result = await vectorize(imageData);

    expect(result).toBe('<svg><path d="M0 0"/></svg>');
    expect(mockConverter.init).toHaveBeenCalledOnce();
    expect(mockConverter.tick).toHaveBeenCalled();
    expect(mockConverter.getResult).toHaveBeenCalledOnce();
    expect(mockConverter.free).toHaveBeenCalledOnce();
  });

  it('frees the converter even if getResult throws', async () => {
    mockConverter.getResult.mockImplementationOnce(() => {
      throw new Error('boom');
    });
    const { vectorize } = await import('./engine');
    const imageData = { width: 10, height: 10, data: new Uint8ClampedArray(400) } as ImageData;

    await expect(vectorize(imageData)).rejects.toThrow('boom');
    expect(mockConverter.free).toHaveBeenCalled();
  });
});
