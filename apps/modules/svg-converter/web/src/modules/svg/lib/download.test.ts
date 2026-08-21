import { describe, it, expect, vi, afterEach } from 'vitest';
import { downloadSvg } from './download';

describe('downloadSvg', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('derives the .svg filename from the original file name and revokes the blob URL', () => {
    const createObjectURL = vi.fn(() => 'blob:mock-url');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', { ...URL, createObjectURL, revokeObjectURL });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const anchor = document.createElement('a');
    const downloadSetter = vi.spyOn(anchor, 'download', 'set');
    vi.spyOn(document, 'createElement').mockReturnValueOnce(anchor);

    downloadSvg('<svg></svg>', 'my-logo.png');

    expect(downloadSetter).toHaveBeenCalledWith('my-logo.svg');
    expect(createObjectURL).toHaveBeenCalledOnce();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
  });

  it('falls back to "image" when the original name is only an extension', () => {
    vi.stubGlobal('URL', { ...URL, createObjectURL: vi.fn(() => 'blob:mock-url'), revokeObjectURL: vi.fn() });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const anchor = document.createElement('a');
    const downloadSetter = vi.spyOn(anchor, 'download', 'set');
    vi.spyOn(document, 'createElement').mockReturnValueOnce(anchor);

    downloadSvg('<svg></svg>', '.png');

    expect(downloadSetter).toHaveBeenCalledWith('image.svg');
  });

  it('preserves a name with no extension as-is', () => {
    vi.stubGlobal('URL', { ...URL, createObjectURL: vi.fn(() => 'blob:mock-url'), revokeObjectURL: vi.fn() });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const anchor = document.createElement('a');
    const downloadSetter = vi.spyOn(anchor, 'download', 'set');
    vi.spyOn(document, 'createElement').mockReturnValueOnce(anchor);

    downloadSvg('<svg></svg>', 'noextension');

    expect(downloadSetter).toHaveBeenCalledWith('noextension.svg');
  });
});
