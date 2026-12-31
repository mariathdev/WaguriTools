import { useTranslation } from 'react-i18next';
import { WaguriLogo } from '@/shared/components/common/WaguriLogo';

export function Header() {
  const { i18n } = useTranslation();
  const next = i18n.language === 'pt' ? 'en' : 'pt';
  return (
    <header className="border-b border-nerd-border-subtle">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-8">
        <a href="/" className="flex items-center gap-3" aria-label="Waguri Tools">
          <WaguriLogo className="h-7 w-auto" />
          <span className="border-l border-nerd-border-subtle pl-3 text-sm text-nerd-muted">Tools</span>
        </a>
        <button type="button" lang={next} onClick={() => i18n.changeLanguage(next)}
          className="rounded-full bg-nerd-card px-4 py-2 text-sm hover:bg-nerd-card-hover">
          {next === 'pt' ? 'Português' : 'English'}
        </button>
      </div>
    </header>
  );
}
