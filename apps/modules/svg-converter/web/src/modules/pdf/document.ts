import { degrees, PDFDocument } from 'pdf-lib';

export type Mode = 'merge' | 'pages' | 'rotate' | 'images';
export type Task = { mode: Mode; files: File[]; pages: string; angle: number };
const limit = 500;

export function indexes(text: string, count: number) {
  const result: number[] = [];
  for (const item of text.split(',')) {
    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(item.trim());
    if (!match) throw Error('range');
    const start = Number(match[1]);
    const end = Number(match[2] ?? start);
    if (
      start < 1 ||
      end > count ||
      start > end ||
      end - start + 1 + result.length > limit
    )
      throw Error('range');
    for (let page = start; page <= end; page++) result.push(page - 1);
  }
  return result;
}

export async function makeDocument({ mode, files, pages, angle }: Task) {
  if (
    !files.length ||
    files.length > 20 ||
    files.reduce((n, f) => n + f.size, 0) > 40 * 1024 * 1024
  )
    throw Error('size');
  if (mode === 'merge' && files.length < 2) throw Error('files');
  if (['pages', 'rotate'].includes(mode) && files.length !== 1)
    throw Error('files');
  const out = await PDFDocument.create();
  for (const file of files) {
    if (mode === 'images') {
      const bitmap = await createImageBitmap(file);
      try {
        if (bitmap.width * bitmap.height > 24_000_000) throw Error('size');
        const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
        const w = Math.max(1, Math.round(bitmap.width * scale)),
          h = Math.max(1, Math.round(bitmap.height * scale));
        const canvas = new OffscreenCanvas(w, h);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw Error('image');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(bitmap, 0, 0, w, h);
        const jpeg = await canvas.convertToBlob({
          type: 'image/jpeg',
          quality: 0.93,
        });
        const img = await out.embedJpg(await jpeg.arrayBuffer());
        const factor = Math.min(1, 842 / Math.max(w, h));
        out
          .addPage([w * factor, h * factor])
          .drawImage(img, { width: w * factor, height: h * factor });
      } finally {
        bitmap.close();
      }
      continue;
    }
    const input = await PDFDocument.load(await file.arrayBuffer());
    const selected =
      mode === 'pages'
        ? indexes(pages, input.getPageCount())
        : input.getPageIndices();
    if (out.getPageCount() + selected.length > limit) throw Error('size');
    for (const page of await out.copyPages(input, selected)) {
      if (mode === 'rotate')
        page.setRotation(degrees((page.getRotation().angle + angle) % 360));
      out.addPage(page);
    }
  }
  if (!out.getPageCount()) throw Error('empty');
  return { bytes: await out.save(), count: out.getPageCount() };
}
