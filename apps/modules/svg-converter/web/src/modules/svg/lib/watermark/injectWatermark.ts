import { WAGURI_LOGO_PATH_D, WAGURI_LOGO_VIEWBOX } from './logoPath';

// Watermark size as a fraction of the host SVG's shortest viewBox dimension,
// so it scales sensibly across a tiny icon-sized trace and a large poster.
const WATERMARK_SCALE = 0.12;
const WATERMARK_MARGIN = 0.03;
const WATERMARK_OPACITY = 0.35;

function parseViewBox(svgEl: Element): { minX: number; minY: number; width: number; height: number } {
  const raw = svgEl.getAttribute('viewBox');
  if (raw) {
    const [minX, minY, width, height] = raw.trim().split(/\s+/).map(Number);
    if ([minX, minY, width, height].every((n) => Number.isFinite(n)) && width > 0 && height > 0) {
      return { minX, minY, width, height };
    }
  }

  const width = Number(svgEl.getAttribute('width'));
  const height = Number(svgEl.getAttribute('height'));
  if (width > 0 && height > 0) {
    return { minX: 0, minY: 0, width, height };
  }

  // Fallback for a root <svg> with neither a usable viewBox nor explicit
  // dimensions — matches vtracer's own default output scale closely enough
  // for the watermark to render at a sane size rather than not at all.
  return { minX: 0, minY: 0, width: 500, height: 500 };
}

// Injects the Waguri logo into the bottom-right corner of a trace
// result, as the free-tier watermark. Pure function: parses the SVG string,
// mutates a detached DOM tree, re-serializes — never touches the network,
// never mutates the input string in place. Falls back to returning the
// original SVG unchanged if parsing fails, rather than throwing, since a
// watermarking bug should never block a user's free download.
export function injectWatermark(svg: string): string {
  try {
    const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
    const parseError = doc.querySelector('parsererror');
    const svgEl = doc.documentElement;

    if (parseError || !svgEl || svgEl.nodeName.toLowerCase() !== 'svg') {
      return svg;
    }

    const { minX, minY, width, height } = parseViewBox(svgEl);
    const shortSide = Math.min(width, height);
    const size = shortSide * WATERMARK_SCALE;
    const margin = shortSide * WATERMARK_MARGIN;

    const logoScale = size / WAGURI_LOGO_VIEWBOX.width;
    const x = minX + width - size - margin;
    const y = minY + height - size - margin;

    const group = doc.createElementNS('http://www.w3.org/2000/svg', 'g');
    group.setAttribute('opacity', String(WATERMARK_OPACITY));
    group.setAttribute('transform', `translate(${x}, ${y}) scale(${logoScale})`);

    const path = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', WAGURI_LOGO_PATH_D);
    path.setAttribute('fill-rule', 'evenodd');
    path.setAttribute('fill', '#1C1C1C');

    group.appendChild(path);
    svgEl.appendChild(group);

    return new XMLSerializer().serializeToString(doc);
  } catch {
    return svg;
  }
}
