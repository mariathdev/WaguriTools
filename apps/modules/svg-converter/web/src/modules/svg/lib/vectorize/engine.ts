// Stable interface over whichever WASM package backs vectorization. Kept
// isolated from the rest of the app so the underlying package can be
// swapped without any component or worker code needing to know.
//
// Backed by `nerdresolve-vtracer` (apps/modules/svg-converter/vtracer-src),
// an in-house WASM build of vtracer's real color-clustering algorithm — see
// docs/adr/0001-vectorization-engine.md for why the previous engine
// (the community `vectortracer` package, black-and-white only) was
// replaced. No tracing parameters are exposed to the caller: corner
// threshold, curve smoothing, and speckle-filter "detail level" are
// internal implementation details a non-technical user can't meaningfully
// reason about, so the engine always traces at vtracer's own best general-
// purpose defaults (see the crate's lib.rs for the fixed constants).
// There is no color-inversion option — that only ever made sense for the
// old binary engine, which discarded real color entirely.

export async function vectorize(imageData: ImageData): Promise<string> {
  const { default: init, ColorImageConverter } = await import('nerdresolve-vtracer');
  await init();

  const converter = new ColorImageConverter(imageData, {
    mode: 'spline',
    filter_speckle: 4
  });

  try {
    converter.init();
    let done = false;
    while (!done) {
      done = converter.tick();
    }
    return converter.getResult();
  } finally {
    converter.free();
  }
}
