import { describe, it, expect } from 'vitest';
import { injectWatermark } from './injectWatermark';
import { WAGURI_LOGO_PATH_D } from './logoPath';

describe('injectWatermark', () => {
  it('injects the logo path into an SVG with an explicit viewBox', () => {
    const input = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M0 0"/></svg>';
    const output = injectWatermark(input);

    expect(output).toContain(WAGURI_LOGO_PATH_D);
    expect(output).toContain('<path d="M0 0"');
  });

  it('injects the logo path into an SVG with only width/height (no viewBox)', () => {
    const input = '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="150"><path d="M0 0"/></svg>';
    const output = injectWatermark(input);

    expect(output).toContain(WAGURI_LOGO_PATH_D);
  });

  it('scales and positions consistently across different aspect ratios', () => {
    const wide = injectWatermark('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100"><path d="M0 0"/></svg>');
    const tall = injectWatermark('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 1000"><path d="M0 0"/></svg>');

    expect(wide).toContain('<g');
    expect(tall).toContain('<g');
    // Watermark scale is derived from the shorter side, so a 1000x100 and a
    // 100x1000 viewBox should both produce a watermark scaled off "100".
    expect(wide).toMatch(/scale\(0\.024\)/);
    expect(tall).toMatch(/scale\(0\.024\)/);
  });

  it('returns the original string unchanged for malformed SVG input', () => {
    const input = 'not even remotely valid xml <<<';
    expect(injectWatermark(input)).toBe(input);
  });

  it('returns the original string unchanged when the root element is not <svg>', () => {
    const input = '<div>not an svg</div>';
    expect(injectWatermark(input)).toBe(input);
  });
});
