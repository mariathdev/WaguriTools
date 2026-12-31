import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { clsx } from 'clsx';
import { ACCEPTED_MIME_TYPES, MAX_FILE_SIZE_BYTES } from '@/modules/svg/lib/image/limits';

interface DropzoneProps {
  onFileSelected: (file: File) => void;
  compact: boolean;
  errorKey: string | null;
}

export function Dropzone({ onFileSelected, errorKey, compact }: DropzoneProps) {
  const { t } = useTranslation();
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      const file = files?.[0];
      if (file) onFileSelected(file);
    },
    [onFileSelected]
  );

  return (
    <div className={compact ? undefined : "mt-4 w-full"}>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragActive(true);
        }}
        onDragLeave={() => setIsDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragActive(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={clsx(
          'flex cursor-pointer items-center justify-center gap-2 border text-center transition-colors hover:bg-nerd-card-hover',
          compact ? 'rounded-full px-4 py-2 text-sm' : 'min-h-80 flex-col rounded-3xl px-5 py-12',
          isDragActive ? 'border-nerd-violet bg-nerd-violet/10' : 'border-nerd-border-subtle bg-nerd-card'
        )}
      >
        <span className={compact ? '' : 'mb-3 rounded-full bg-nerd-card-hover p-4'}>
          <svg width={compact ? 16 : 26} height={compact ? 16 : 26} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" aria-hidden="true">
            <path d="M12 4v16M4 12h16" />
          </svg>
        </span>
        <p className="text-nerd-text">{isDragActive ? t('dropzone.active') : t(compact ? 'dropzone.replace' : 'dropzone.idle')}</p>
        {!compact && <p className="text-sm text-nerd-muted">
          {t('dropzone.hint', { maxSizeMb: Math.round(MAX_FILE_SIZE_BYTES / 1024 / 1024) })}
        </p>}
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_MIME_TYPES.join(',')}
          className="hidden"
          onChange={(e) => { handleFiles(e.target.files); e.target.value = ''; }}
        />
      </div>
      {errorKey && <p className="mt-3 text-sm text-red-400">{t(errorKey)}</p>}
    </div>
  );
}
