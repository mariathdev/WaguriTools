import { ConverterPage } from '@/modules/svg/pages/ConverterPage';
import { Header } from '@/shared/components/layout/Header';

function App() {
  return (
    <>
      <Header />
      <ConverterPage />
      <footer className="developer-credit">
      <a href="https://waguri.dev/" target="_blank" rel="noopener noreferrer">
        <img src="/brand/waguri-mark.svg" width="15" height="17" alt="" />
        <span>Desenvolvido por <span className="developer-credit-name">waguri.dev</span></span>
      </a>
    </footer>
    </>
  );
}

export default App;
