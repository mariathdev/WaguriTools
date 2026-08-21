export function downloadSvg(svg: string, originalFileName: string): void {
  const baseName = originalFileName.replace(/\.[^.]+$/, '') || 'image';
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${baseName}.svg`;
  anchor.click();

  URL.revokeObjectURL(url);
}
