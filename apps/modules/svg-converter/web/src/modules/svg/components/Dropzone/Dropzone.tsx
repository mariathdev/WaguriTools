import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { clsx } from 'clsx';
import { ACCEPTED_MIME_TYPES, MAX_FILE_SIZE_BYTES } from '@/modules/svg/lib/image/limits';

interface DropzoneProps {
  onFileSelected: (file: File) => void;
  errorKey: string | null;
}

export function Dropzone({ onFileSelected, errorKey }: DropzoneProps) {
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
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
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
          'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-12 text-center transition-colors',
          isDragActive ? 'border-nerd-violet bg-nerd-violet/10' : 'border-nerd-border-subtle bg-nerd-card'
        )}
      >
        <p className="text-nerd-text">{isDragActive ? t('dropzone.active') : t('dropzone.idle')}</p>
        <p className="text-sm text-nerd-muted">
          {t('dropzone.hint', { maxSizeMb: Math.round(MAX_FILE_SIZE_BYTES / 1024 / 1024) })}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_MIME_TYPES.join(',')}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
      {errorKey && <p className="mt-3 text-sm text-red-400">{t(errorKey)}</p>}
    </div>
  );
}
