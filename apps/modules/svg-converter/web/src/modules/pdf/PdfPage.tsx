import { useState, useRef, useEffect } from 'react';
import type { Mode } from './document';

const help = {
  merge: [
    'Combine dois ou mais PDFs na ordem da lista.',
    'Combine two or more PDFs in list order.',
  ],
  pages: [
    'Escolha quais páginas manter e em que ordem.',
    'Choose which pages to keep and in which order.',
  ],
  rotate: [
    'Gire todas as páginas no sentido horário.',
    'Rotate every page clockwise.',
  ],
  images: [
    'Monte um PDF com uma foto por página. O fundo transparente fica branco.',
    'Create a PDF with one photo per page. Transparent areas become white.',
  ],
};
export function PdfPage({
  mode,
  pt,
  title,
}: {
  mode: Mode;
  pt: boolean;
  title: string;
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [pages, setPages] = useState('');
  const [angle, setAngle] = useState(90);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ url: string; count: number }>();
  const job = useRef<Worker | null>(null);
  const timeout = useRef<number>(0);
  const multi = mode === 'merge' || mode === 'images';
  const image = mode === 'images';
  const message = (br: string, en: string) => (pt ? br : en);
  useEffect(
    () => () => {
      job.current?.terminate();
      clearTimeout(timeout.current);
    },
    [],
  );
  useEffect(
    () => () => {
      if (result) URL.revokeObjectURL(result.url);
    },
    [result],
  );
  function reset() {
    setResult(undefined);
    setError('');
  }
  function select(list: File[]) {
    reset();
    if (
      list.length > 20 ||
      list.reduce((n, f) => n + f.size, 0) > 40 * 1024 * 1024
    ) {
      setError('size');
      return;
    }
    if (
      list.some((f) => !(image ? /\.(png|jpe?g)$/i : /\.pdf$/i).test(f.name))
    ) {
      setError('file');
      return;
    }
    setFiles(list);
  }
  function processFiles() {
    reset();
    setBusy(true);
    const worker = new Worker(new URL('./pdf.worker.ts', import.meta.url), {
      type: 'module',
    });
    job.current = worker;
    function finish() {
      worker.terminate();
      clearTimeout(timeout.current);
      setBusy(false);
    }
    worker.onerror = () => {
      finish();
      setError('file');
    };
    worker.onmessage = ({ data }) => {
      finish();
      if (data.error) {
        setError(data.error);
        return;
      }
      setResult({
        url: URL.createObjectURL(
          new Blob([data.bytes], { type: 'application/pdf' }),
        ),
        count: data.count,
      });
    };
    timeout.current = window.setTimeout(() => {
      finish();
      setError('size');
    }, 60000);
    worker.postMessage({ files, mode, pages, angle });
  }
  return (
    <main className="pdf-page">
      {!document.documentElement.dataset.tool && <title>{`${title} · Waguri Tools`}</title>}
      <h1 className="text-3xl">{title}</h1>
      <p>{help[mode][pt ? 0 : 1]}</p>
      <fieldset disabled={busy}>
        <label
          className="pick"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (!busy)
              select([...(multi ? files : []), ...e.dataTransfer.files]);
          }}
        >
          <input
            type="file"
            multiple={multi}
            accept={image ? 'image/png,image/jpeg' : 'application/pdf'}
            onChange={(e) => {
              if (e.target.files?.length)
                select([...(multi ? files : []), ...e.target.files]);
              e.target.value = '';
            }}
          />
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 16V3m-5 5 5-5 5 5M4 15v4a2 2 0 002 2h12a2 2 0 002-2v-4" />
          </svg>
          <strong>
            {message(
              'Escolha ou arraste ' + (multi ? 'arquivos' : 'um arquivo'),
              'Choose or drop ' + (multi ? 'files' : 'a file'),
            )}
          </strong>
          <small>
            {image ? 'PNG, JPEG' : 'PDF'} ·{' '}
            {multi ? '20 ' + message('arquivos', 'files') + ' · ' : ''}40 MB
          </small>
        </label>
        {files.map((f, i) => (
          <div className="pdf-row" key={i}>
            <span>
              {i + 1}. {f.name}
            </span>
            {multi && (
              <>
                <button
                  disabled={!i}
                  onClick={() => {
                    const a = files.slice();
                    a.splice(i, 1);
                    a.splice(i - 1, 0, f);
                    select(a);
                  }}
                  aria-label={message('Subir ', 'Move up ') + f.name}
                >
                  ↑
                </button>
                <button
                  disabled={i === files.length - 1}
                  onClick={() => {
                    const a = files.slice();
                    a.splice(i, 1);
                    a.splice(i + 1, 0, f);
                    select(a);
                  }}
                  aria-label={message('Descer ', 'Move down ') + f.name}
                >
                  ↓
                </button>
              </>
            )}
            <button
              onClick={() => select(files.filter((_, j) => i !== j))}
              aria-label={message('Remover ', 'Remove ') + f.name}
            >
              ×
            </button>
          </div>
        ))}
        {mode === 'pages' && (
          <label className="pdf-field">
            {message('Páginas', 'Pages')}
            <input
              value={pages}
              onChange={(e) => {
                reset();
                setPages(e.target.value);
              }}
              placeholder="3, 1-2, 5"
            />
          </label>
        )}
        {mode === 'rotate' && (
          <label className="pdf-field">
            {message('Ângulo', 'Angle')}
            <select
              value={angle}
              onChange={(e) => {
                reset();
                setAngle(+e.target.value);
              }}
            >
              {[90, 180, 270].map((n) => (
                <option key={n} value={n}>
                  {n}°
                </option>
              ))}
            </select>
          </label>
        )}
        {!result && (
          <button
            className="pdf-action"
            onClick={processFiles}
            disabled={
              files.length < (mode === 'merge' ? 2 : 1) ||
              (mode === 'pages' && !pages.trim())
            }
          >
            {busy
              ? message('Processando…', 'Processing…')
              : message('Gerar PDF', 'Create PDF')}
          </button>
        )}
      </fieldset>
      <div role="status">
        {result && (
          <a
            className="pdf-action"
            href={result.url}
            download={'waguri-' + mode + '.pdf'}
          >
            {message('Baixar PDF', 'Download PDF')} · {result.count}{' '}
            {message(
              result.count === 1 ? 'página' : 'páginas',
              result.count === 1 ? 'page' : 'pages',
            )}
          </a>
        )}
        {error && (
          <p className="mt-4">
            {error === 'range'
              ? message(
                  'Verifique o intervalo. Exemplo 3, 1-2.',
                  'Check the range. Try 3, 1-2.',
                )
              : error === 'size'
                ? message(
                    'Use arquivos menores. Máximo de 500 páginas.',
                    'Use smaller files. Limit 500 pages.',
                  )
                : message(
                    'Confira o formato e use um arquivo válido sem senha.',
                    'Check the format and choose a valid unencrypted file.',
                  )}
          </p>
        )}
      </div>
      <p className="text-sm">
        {message(
          'Seus arquivos ficam neste navegador. Use cópias de documentos simples, sem assinaturas digitais ou formulários.',
          'Files stay in this browser. Use copies of simple documents without digital signatures or forms.',
        )}
      </p>
    </main>
  );
}
