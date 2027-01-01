import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dropzone } from '@/modules/svg/components/Dropzone/Dropzone';
import { PreviewCompare } from '@/modules/svg/components/PreviewCompare/PreviewCompare';
import { decodeAndNormalize, ImageValidationException } from '@/modules/svg/lib/image/decode';
import { downloadSvg } from '@/modules/svg/lib/download';
import { injectWatermark } from '@/modules/svg/lib/watermark/injectWatermark';
import { useTraceWorker } from '@/modules/svg/hooks/useTraceWorker';
import { SeoHead } from '@/shared/components/common/SeoHead';

export function ConverterPage() {
  const { t } = useTranslation();
  const [file, setFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [imageData, setImageData] = useState<ImageData | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const { svg, isProcessing, error, trace } = useTraceWorker();
  const objectUrlRef = useRef<string | null>(null);

  const displaySvg = useMemo(() => {
    if (!svg) return svg;
    return injectWatermark(svg);
  }, [svg]);

  async function handleFileSelected(selected: File) {
    setErrorKey(null);

    try {
      const decoded = await decodeAndNormalize(selected);
      setImageData(decoded);
      setFile(selected);

      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      const url = URL.createObjectURL(selected);
      objectUrlRef.current = url;
      setOriginalUrl(url);
    } catch (e) {
      if (e instanceof ImageValidationException) {
        setErrorKey(`dropzone.errors.${e.reason}`);
      } else {
        setErrorKey('dropzone.errors.decode');
      }
    }
  }

  async function trySample() {
    try {
      const response = await fetch('/brand/sample.png');
      if (!response.ok) throw new Error('Sample unavailable');
      await handleFileSelected(new File([await response.blob()], 'waguri.png', { type: 'image/png' }));
    } catch {
      setErrorKey('dropzone.errors.decode');
    }
  }

  useEffect(() => {
    if (imageData) trace(imageData);
  }, [imageData, trace]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-5 pb-6 pt-10 sm:pt-16">
      {!document.documentElement.dataset.tool && <SeoHead />}

      <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium">{t('hero.title')}</h1>
          <p className="mt-1 text-nerd-muted">{t('hero.subtitle')}</p>
        </div>
        <Dropzone compact={!!originalUrl} onFileSelected={handleFileSelected} errorKey={errorKey} />
        {!originalUrl && (
          <button type="button" onClick={trySample}
            className="mx-auto flex items-center gap-2 rounded-full bg-nerd-card px-4 py-2 text-sm text-nerd-text hover:bg-nerd-card-hover">
            <img className="rounded-md bg-white p-1" src="/brand/sample.png" alt="" width="26" height="26" />
            {t('dropzone.sample')}
          </button>
        )}
      </header>

      {originalUrl && (
        <div className="mt-8 space-y-6">
          <PreviewCompare originalUrl={originalUrl} svg={displaySvg} isProcessing={isProcessing} />

          {error && <p className="text-sm text-red-400">{error}</p>}

          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              disabled={!displaySvg}
              onClick={() => file && displaySvg && downloadSvg(displaySvg, file.name)}
              className="rounded-full bg-nerd-violet px-6 py-3 font-medium text-nerd-bg disabled:opacity-40"
            >
              {t('download.button')}
            </button>

          </div>
        </div>
      )}

      <p className="mt-7 text-center text-sm text-nerd-muted">{t('privacy.note')}</p>


    </main>
  );
}
