import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ConverterPage } from '@/modules/svg/pages/ConverterPage';
import { Header } from '@/shared/components/layout/Header';
import { PdfPage } from '@/modules/pdf/PdfPage';
const tools = [
  ['svg', 'Imagem em SVG', 'Image to SVG'],
  ['merge', 'Juntar PDFs', 'Merge PDFs'],
  ['pages', 'Extrair páginas', 'Extract pages'],
  ['rotate', 'Girar PDF', 'Rotate PDF'],
  ['images', 'Imagens em PDF', 'Images to PDF'],
] as const;
function App() {
  const pt = useTranslation().i18n.language === 'pt';
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const update = () => setHash(location.hash);
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  const current = tools.find((tool) => '#' + tool[0] === hash) ?? tools[0];
  const lang = pt ? 1 : 2;
  return (
    <>
      <Header />
      <nav className="toolnav" aria-label={pt ? 'Ferramentas' : 'Tools'}>
        {tools.map((t) => (
          <a
            key={t[0]}
            href={'#' + t[0]}
            aria-current={t === current ? 'page' : undefined}
          >
            {t[lang]}
          </a>
        ))}
      </nav>
      {current[0] === 'svg' ? (
        <ConverterPage />
      ) : (
        <PdfPage
          key={current[0]}
          mode={current[0]}
          title={current[lang]}
          pt={pt}
        />
      )}
      <footer className="developer-credit">
        <a href="https://waguri.dev/" target="_blank" rel="noopener noreferrer">
          <img src="/brand/waguri-mark.svg" width="18" height="20" alt="" />
          <span>
            Desenvolvido por{' '}
            <span className="developer-credit-name">Waguri.dev</span>
          </span>
        </a>
      </footer>
    </>
  );
}
export default App;
