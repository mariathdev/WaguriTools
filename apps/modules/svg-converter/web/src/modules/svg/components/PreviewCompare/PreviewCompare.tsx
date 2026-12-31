import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface PreviewCompareProps {
  originalUrl: string;
  svg: string | null;
  isProcessing: boolean;
}

export function PreviewCompare({ originalUrl, svg, isProcessing }: PreviewCompareProps) {
  const { t } = useTranslation();

  const [dark, setDark] = useState(false);
  const surface = {
    backgroundColor: dark ? '#202020' : '#fafafa',
    backgroundImage: 'conic-gradient(#80808020 25%, transparent 0 50%, #80808020 0 75%, transparent 0)',
    backgroundSize: '20px 20px'
  };

  return (
    <>
      <div className="mb-3 flex justify-end">
        <button type="button" aria-pressed={dark} onClick={() => setDark(!dark)}
          className="flex items-center gap-2 rounded-full px-3 py-1 text-sm text-nerd-muted hover:bg-nerd-card">
          <span className="h-3 w-3 rounded-full border border-neutral-500" style={{ backgroundColor: surface.backgroundColor }} />
          {t('preview.dark')}
        </button>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-nerd-border-subtle bg-nerd-card p-4">
          <p className="mb-2 text-sm text-nerd-muted">{t('preview.original')}</p>
          <img src={originalUrl} alt={t('preview.original')} style={surface} className="mx-auto h-80 w-full rounded-xl object-contain p-6" />
        </div>
        <div className="relative rounded-3xl border border-nerd-border-subtle bg-nerd-card p-4">
          <p className="mb-2 text-sm text-nerd-muted">{t('preview.result')}</p>
          {svg ? (
            <div
              className="mx-auto flex h-80 max-w-full items-center rounded-xl p-6 [&_svg]:mx-auto [&_svg]:max-h-full [&_svg]:max-w-full"
              style={surface}
              dangerouslySetInnerHTML={{ __html: svg }}
            />
          ) : (
            <div className="flex h-80 items-center justify-center text-nerd-muted">
              {isProcessing ? t('preview.processing') : null}
            </div>
          )}
          {isProcessing && svg && (
            <div className="absolute inset-0 flex items-center justify-center rounded-3xl bg-black/40 text-white">
              {t('preview.processing')}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
