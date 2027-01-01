import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { indexes, makeDocument } from './document';
async function sample(...widths: number[]) {
  const doc = await PDFDocument.create();
  for (const w of widths) doc.addPage([w, 300]);
  const bytes = await doc.save();
  return { size: bytes.length, arrayBuffer: async () => bytes.buffer } as File;
}
describe('local documents', () => {
  it('preserves requested order and repeated pages', () =>
    expect(indexes('3,1-2,2', 3)).toEqual([2, 0, 1, 1]));
  it('rejects invalid ranges', () => {
    for (const s of ['0', '3-2', '2.5', '1-600', ''])
      expect(() => indexes(s, 3)).toThrow();
  });
  it('merges pages in file order', async () => {
    const { bytes } = await makeDocument({
      mode: 'merge',
      files: [await sample(212), await sample(101)],
      angle: 90,
      pages: '',
    });
    expect(
      (await PDFDocument.load(bytes)).getPages().map((p) => p.getWidth()),
    ).toEqual([212, 101]);
  });
  it('extracts just the requested pages', async () => {
    const { bytes } = await makeDocument({
      mode: 'pages',
      files: [await sample(201, 202, 203)],
      pages: '3,1',
      angle: 90,
    });
    expect(
      (await PDFDocument.load(bytes)).getPages().map((p) => p.getWidth()),
    ).toEqual([203, 201]);
  });
  it('rotates pages', async () => {
    const { bytes } = await makeDocument({
      mode: 'rotate',
      files: [await sample(201)],
      angle: 270,
      pages: '',
    });
    expect(
      (await PDFDocument.load(bytes)).getPage(0).getRotation().angle,
    ).toEqual(270);
  });
});
