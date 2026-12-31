import { useTranslation } from 'react-i18next';

interface PreviewCompareProps {
  originalUrl: string;
  svg: string | null;
  isProcessing: boolean;
}

export function PreviewCompare({ originalUrl, svg, isProcessing }: PreviewCompareProps) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="rounded-3xl border border-nerd-border-subtle bg-nerd-card p-4">
        <p className="mb-2 text-sm text-nerd-muted">{t('preview.original')}</p>
        <img src={originalUrl} alt="" className="mx-auto h-80 max-w-full object-contain" />
      </div>
      <div className="relative rounded-3xl border border-nerd-border-subtle bg-nerd-card p-4">
        <p className="mb-2 text-sm text-nerd-muted">{t('preview.result')}</p>
        {svg ? (
          // Result is real vector markup produced by our own tracing
          // pipeline (see lib/vectorize/engine.ts) — not a data-URI wrapper
          // around the raster original, which is the "fake SVG" pattern
          // this product explicitly avoids. This is just the display
          // technique for showing that real output inline.
          //
          // The checkerboard background (standard image-editor convention
          // for "this area is transparent") sits behind the rendered SVG so
          // real alpha transparency in the tracing result — preserved
          // end-to-end by the color engine, see vtracer-src's svg.rs — is
          // visibly distinguishable from an opaque white/black fill, not
          // just implied by it matching the card's own background color.
          <div
            className="mx-auto flex h-80 max-w-full items-center rounded-xl [&_svg]:mx-auto [&_svg]:max-h-80"
            style={{
              backgroundImage:
                'linear-gradient(45deg, #34343A 25%, transparent 25%), linear-gradient(-45deg, #34343A 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #34343A 75%), linear-gradient(-45deg, transparent 75%, #34343A 75%)',
              backgroundSize: '16px 16px',
              backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px'
            }}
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
  );
}
