<h1 align="center">
  <img src="docs/images/banner.svg" width="100%" alt="Waguri Tools">
</h1>

<p align="center"><strong>Vectorize images and work with PDFs in your browser.</strong></p>

<p align="center">
  <a href="https://tools.waguri.dev/">All tools</a> · <a href="https://tools.waguri.dev/rapido/">Quick tools</a> ·
  <a href="#getting-started">Get started</a> ·
  <a href="#interface-tour">Interface tour</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#verification">Verification</a>
</p>

The [full catalog](https://tools.waguri.dev/) brings together the five quick tools in this repository and 115 tools from [WaguriPDF](https://github.com/mariathdev/WaguriPDF), our Portuguese edition of BentoPDF. Search by task or star the tools you use most.

Try the Waguri mark or choose a local image. Compare the original with the traced paths, switch the background to inspect transparent edges, then download the watermarked SVG. The image stays on your device.

[![Original image and traced SVG on a light checkerboard](docs/screenshots/result.png)](https://tools.waguri.dev/rapido/#svg)

## Five tools, all local

| Open a tool | What to try |
| --- | --- |
| [Image to SVG](https://tools.waguri.dev/rapido/#svg) | Trace a PNG or JPEG, compare the result and download the SVG with a Waguri watermark. |
| [Merge PDFs](https://tools.waguri.dev/rapido/#merge) | Add two files. Move the second one up to change the order of the output. |
| [Extract pages](https://tools.waguri.dev/rapido/#pages) | Enter `3, 1-2` to put page three first and keep the next two in their original order. |
| [Rotate PDF](https://tools.waguri.dev/rapido/#rotate) | Rotate the whole document clockwise by 90°, 180° or 270°. |
| [Images to PDF](https://tools.waguri.dev/rapido/#images) | Arrange PNG and JPEG files into a single document, one image per page. |

| [Arrange files](https://tools.waguri.dev/rapido/#merge) | [On a phone](docs/screenshots/pdf-mobile.png) |
| --- | :---: |
| [![Two files ready to merge](docs/screenshots/pdf.png)](https://tools.waguri.dev/rapido/#merge) | <img src="docs/screenshots/pdf-mobile.png" width="154" alt="PDF merge controls on mobile"> |

Use unencrypted, static PDFs. Keep the originals, especially for forms and signed documents. The PDF tools accept up to 40 MB in total, 20 input files and 500 output pages. The image tool renders photos on white and fits the longest edge within 2,400 pixels.

## Getting started

Use Node.js 24 and npm. The prebuilt WebAssembly module is included.

```sh
git clone https://github.com/mariathdev/WaguriTools.git
cd WaguriTools/apps/modules/svg-converter/web
npm ci
npm run dev
```

Open [localhost on port 5174](http://localhost:5174). The interface starts in English or Portuguese based on your browser. Use the language button in the header to switch.

## Interface tour

| Select an image | Compare on a phone |
| --- | --- |
| [![Choose a local file or try the Waguri sample](docs/screenshots/sample.png)](docs/screenshots/sample.png) | [![Mobile preview of the traced image](docs/screenshots/result-mobile.png)](docs/screenshots/result-mobile.png) |

[Open the mobile upload view](docs/screenshots/sample-mobile.png)

## How it works

[PDF operations](apps/modules/svg-converter/web/src/modules/pdf/document.ts) run in a [separate worker](apps/modules/svg-converter/web/src/modules/pdf/pdf.worker.ts) using [pdf-lib](apps/modules/svg-converter/web/public/pdf-lib-LICENSE.txt). The browser creates the download locally. Switching tools clears the selected files.

The [image decoder](apps/modules/svg-converter/web/src/modules/svg/lib/image/decode.ts) prepares the pixels. A [worker](apps/modules/svg-converter/web/src/modules/svg/workers/trace.worker.ts) runs [Rust bindings](apps/modules/svg-converter/vtracer-src/waguri-vtracer/src/lib.rs) to generate paths. Changing the background affects only the preview.

<details>
<summary>Rebuild the WebAssembly module</summary>

From the repository root, use Rust with the WebAssembly target and wasm-bindgen CLI 0.2.126.

```sh
cd apps/modules/svg-converter/vtracer-src/waguri-vtracer
rustup target add wasm32-unknown-unknown
RUSTFLAGS="--remap-path-prefix=$HOME=/build --remap-path-prefix=$PWD=/workspace" cargo build --locked --target wasm32-unknown-unknown --release
wasm-bindgen target/wasm32-unknown-unknown/release/waguri_vtracer.wasm --target web --out-dir ../pkg
```

</details>

## Verification

In the web directory, run `npm test` for page ordering, rotation, decoding, vectorization, watermark and download checks. Run `npm run lint` for source checks. Run `npm run build` to type-check and build the static site.

[Inter font license](shared/assets/fonts/Inter-OFL.txt)

<p align="center"><a href="https://waguri.dev/"><img src="docs/brand/waguri-mark.svg" alt="" width="17" height="19"></a> &nbsp;<sub>Desenvolvido por <a href="https://waguri.dev/">Waguri.dev</a></sub></p>
