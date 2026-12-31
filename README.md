<h1 align="center">
  <img src="docs/images/banner.svg" width="100%" alt="Waguri Tools">
</h1>

<p align="center"><strong>Trace a PNG or JPEG into SVG in your browser.</strong></p>

<p align="center">
  <a href="#getting-started">Get started</a> ·
  <a href="#interface-tour">Interface tour</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#verification">Verification</a>
</p>

Try the Waguri mark or choose a local image. Compare the original with the traced paths, switch the background to inspect transparent edges, then download the watermarked SVG. The image stays on your device.

[![Original image and traced SVG on a light checkerboard](docs/screenshots/result.png)](docs/screenshots/result.png)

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

In the web directory, run `npm test` for decoding, vectorization, watermark and download checks. Run `npm run build` to type-check and build the static site.

[Inter font license](shared/assets/fonts/Inter-OFL.txt)

<p align="center"><sub>Desenvolvido por <a href="https://waguri.dev/">waguri.dev</a></sub></p>
