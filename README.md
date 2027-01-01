<h1 align="center">
  <img src="docs/images/banner.svg" width="100%" alt="Waguri Tools">
</h1>

<p align="center"><strong>Da imagem aos traços vetoriais, no seu navegador.</strong></p>
<p align="center"><a href="https://tools.waguri.dev/rapido/#svg">Vetorizar imagem</a> · <a href="https://tools.waguri.dev/">Catálogo completo</a> · <a href="#como-executar">Instalação</a> · <a href="#por-dentro-do-código">Código</a></p>

Experimente com o símbolo da Waguri ou escolha um PNG ou JPEG. Alterne entre fundos claros e escuros para conferir as bordas transparentes. A marca da Waguri acompanha o SVG baixado.

[![Imagem original e prévia dos traços em SVG](docs/screenshots/result.png)](https://tools.waguri.dev/rapido/#svg)

## Cinco ferramentas rápidas

| Ferramenta | Experimente |
| --- | --- |
| [Imagem em SVG](https://tools.waguri.dev/rapido/#svg) | Compare a imagem original com os traços gerados em Rust. |
| [Juntar PDFs](https://tools.waguri.dev/rapido/#merge) | Selecione dois arquivos e troque a ordem antes de baixar. |
| [Extrair páginas](https://tools.waguri.dev/rapido/#pages) | Digite `3, 1-2` para trazer a terceira página para o início. |
| [Girar PDF](https://tools.waguri.dev/rapido/#rotate) | Gire todas as páginas em 90°, 180° ou 270°. |
| [Imagens em PDF](https://tools.waguri.dev/rapido/#images) | Ordene as fotos e salve uma por página. |

O [catálogo](https://tools.waguri.dev/) inclui também 115 ferramentas do [WaguriPDF](https://github.com/mariathdev/WaguriPDF), nossa edição em português do BentoPDF.

<details>
<summary>Prévia no computador e no celular</summary>

| [Organizar arquivos](https://tools.waguri.dev/rapido/#merge) | [No celular](docs/screenshots/pdf-mobile.png) |
| --- | :---: |
| ![Dois arquivos na fila](docs/screenshots/pdf.png) | <img src="docs/screenshots/pdf-mobile.png" width="154" alt="Controles no celular"> |
| ![Escolher imagem](docs/screenshots/sample.png) | <img src="docs/screenshots/result-mobile.png" width="154" alt="Resultado no celular"> |

[Seleção de arquivos no celular](docs/screenshots/sample-mobile.png)

</details>

Use PDFs estáticos sem senha. Preserve os originais, sobretudo os formulários e documentos assinados. Os limites são 40 MB no total, 20 arquivos de entrada e 500 páginas de saída. Na conversão de fotos para PDF, o fundo é branco e o maior lado fica limitado a 2.400 pixels.

## Como executar

Use Node.js 24 e npm. O módulo WebAssembly já vem compilado.

```sh
git clone https://github.com/mariathdev/WaguriTools.git
cd WaguriTools/apps/modules/svg-converter/web
npm ci
npm run dev
```

Abra [localhost na porta 5174](http://localhost:5174). O idioma inicial acompanha o navegador. Para alternar entre português e inglês, use o botão do cabeçalho.

## Por dentro do código

Um [Web Worker](apps/modules/svg-converter/web/src/modules/pdf/pdf.worker.ts) executa as [operações de PDF](apps/modules/svg-converter/web/src/modules/pdf/document.ts) com [pdf-lib](apps/modules/svg-converter/web/public/pdf-lib-LICENSE.txt). O navegador prepara o arquivo para download e limpa a seleção quando você muda de ferramenta.

O [decodificador](apps/modules/svg-converter/web/src/modules/svg/lib/image/decode.ts) prepara os pixels. Outro [worker](apps/modules/svg-converter/web/src/modules/svg/workers/trace.worker.ts) chama o [código em Rust](apps/modules/svg-converter/vtracer-src/waguri-vtracer/src/lib.rs) via WebAssembly para gerar os traços. A cor do fundo muda apenas a prévia.

<details>
<summary>Recompilar o módulo WebAssembly</summary>

Na raiz do repositório, use Rust com o destino WebAssembly e a CLI wasm-bindgen 0.2.126.

```sh
cd apps/modules/svg-converter/vtracer-src/waguri-vtracer
rustup target add wasm32-unknown-unknown
RUSTFLAGS="--remap-path-prefix=$HOME=/build --remap-path-prefix=$PWD=/workspace" cargo build --locked --target wasm32-unknown-unknown --release
wasm-bindgen target/wasm32-unknown-unknown/release/waguri_vtracer.wasm --target web --out-dir ../pkg
```

</details>

## Verificação

Na pasta web, `npm test` cobre ordem das páginas, rotação, decodificação, vetorização, marca e download. Execute `npm run lint` para analisar o código e `npm run build` para verificar os tipos e gerar o site estático.

[Licença da fonte Inter](shared/assets/fonts/Inter-OFL.txt)

<p align="center"><a href="https://waguri.dev/"><img src="docs/brand/waguri-mark.svg" alt="" width="17" height="19"></a> &nbsp;<sub>Desenvolvido por <a href="https://waguri.dev/">Waguri.dev</a></sub></p>
