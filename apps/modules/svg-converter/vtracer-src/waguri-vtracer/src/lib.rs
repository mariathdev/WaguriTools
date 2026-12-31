//! In-house WASM bindings to vtracer's real color-clustering algorithm
//! (`visioncortex::color_clusters`), following ADR 0001's option 2. The
//! upstream `vtracer` crate only ships this as `webapp/`, a wasm-bindgen
//! crate that reads/writes the DOM directly (`canvas_id`/`svg_id`, see
//! vtracer's webapp/src/conversion/color_image.rs) — incompatible with this
//! project's Web Worker architecture. This module ports that same clustering
//! algorithm behind an `ImageData` in / SVG `String` out interface (modeled
//! on the community `vectortracer` package's `BinaryImageConverter`, which
//! already solved that problem for the black-and-white case), so it can run
//! off the main thread with no DOM access, and additionally preserves the
//! image's real RGBA alpha channel end to end (upstream's DOM version has no
//! alpha story — it only ever emits solid hex fills — and vectortracer's
//! BinaryImageConverter collapses to pure black/white before tracing, which
//! is the root cause this crate exists to fix).
mod svg;
mod utils;

use serde::{Deserialize, Serialize};
use svg::Svg;
use tsify::Tsify;
use visioncortex::color_clusters::{KeyingAction, Runner, RunnerConfig};
use visioncortex::{Color, ColorImage, PathSimplifyMode};
use wasm_bindgen::prelude::*;
use web_sys::ImageData;

#[wasm_bindgen(start)]
pub fn main() {
    utils::set_panic_hook();
    let _ = console_log::init();
}

fn path_simplify_mode(s: &str) -> PathSimplifyMode {
    match s {
        "polygon" => PathSimplifyMode::Polygon,
        "spline" => PathSimplifyMode::Spline,
        _ => PathSimplifyMode::Spline,
    }
}

// Fixed, non-configurable tracing parameters. The product intentionally
// exposes no "corner threshold" / "curve smoothing" / "detail level" /
// "invert colors" knobs to end users — those are vtracer internals a
// non-technical user can't reason about, and every value here is vtracer's
// own documented default for its best general-purpose quality (curve mode,
// 60°/45° corner and splice thresholds, etc.), the same defaults the
// previous BinaryImageConverter-based engine also shipped with.
const CORNER_THRESHOLD_RAD: f64 = 60.0 * std::f64::consts::PI / 180.0;
const LENGTH_THRESHOLD: f64 = 4.0;
const MAX_ITERATIONS: usize = 10;
const SPLICE_THRESHOLD_RAD: f64 = 45.0 * std::f64::consts::PI / 180.0;
const PATH_PRECISION: u32 = 8;
// RunnerConfig.is_same_color_a is a right-shift applied to each color
// channel before comparing pixels for clustering — i.e. how many bits of
// color precision to *drop*, not how many to keep. vtracer's own default
// user-facing "color precision" of 6 (out of 8 bits) is converted to this
// shift as `8 - 6 = 2` (see vtracer's frontend/color_cluster.rs,
// ColorClusterFrontend::default's color_precision_loss). Passing 6 directly
// as the shift (an earlier version of this crate's mistake) drops 6 of 8
// bits, leaving only 2 meaningful bits per channel — coarse enough that
// visually distinct colors (e.g. a saturated yellow and a mid-tone green)
// clustered together, silently merging separate shapes into one.
const COLOR_PRECISION_LOSS: i32 = 2;
const LAYER_DIFFERENCE: i32 = 16;

#[derive(Tsify, Debug, Serialize, Deserialize)]
#[tsify(into_wasm_abi, from_wasm_abi)]
pub struct ColorTraceOptions {
    #[tsify(type = "'polygon'|'spline'")]
    pub mode: String,
    /// Minimum cluster area (in pixels) to keep — smaller clusters are
    /// discarded as noise/speckle. Matches the previous binary engine's
    /// filterSpeckle option, applied here as the color runner's
    /// good_min_area.
    pub filter_speckle: usize,
}

// One clustering pass. Called twice by init() below with different
// `hierarchical` values (see the comment there for why): once
// HIERARCHICAL_MAX on the source image, once more with hierarchical: 0 (no
// stage 2 at all) on that first pass's flattened output.
fn cluster_pass(image: ColorImage, good_min_area: usize, hierarchical: u32) -> visioncortex::color_clusters::Clusters {
    let runner = Runner::new(
        RunnerConfig {
            // vtracer's own frontend couples this to layer_difference == 0
            // (frontend/color_cluster.rs upstream) — not independent
            // settings, so mirrored here rather than left at a fixed value.
            diagonal: LAYER_DIFFERENCE == 0,
            hierarchical,
            batch_size: 25600,
            good_min_area,
            good_max_area: (image.width * image.height) as usize,
            is_same_color_a: COLOR_PRECISION_LOSS,
            is_same_color_b: 1,
            deepen_diff: LAYER_DIFFERENCE,
            hollow_neighbours: 1,
            // No chroma-keying: unlike the real vtracer crate (which keys
            // out fully-transparent pixels to a sentinel color before
            // clustering, then discards that layer — see
            // frontend/keying.rs), ImageData here always carries the
            // source image's real alpha channel straight from decode.ts's
            // canvas read. Every cluster's own averaged alpha
            // (residue_color().a) is propagated to its SVG path instead,
            // so no fake "background color" stand-in / key color is
            // needed.
            key_color: Color::default(),
            keying_action: KeyingAction::Discard,
        },
        image,
    );

    let mut builder = runner.start();
    while !builder.tick() {}
    builder.result()
}

#[wasm_bindgen]
pub struct ColorImageConverter {
    width: usize,
    height: usize,
    source_image: Option<ColorImage>,
    clusters: Option<visioncortex::color_clusters::Clusters>,
    counter: usize,
    mode: PathSimplifyMode,
    filter_speckle: usize,
    svg: Svg,
}

#[wasm_bindgen]
impl ColorImageConverter {
    #[wasm_bindgen(constructor)]
    pub fn new(image_data: ImageData, options: ColorTraceOptions) -> Self {
        let data = image_data.data();
        let width = image_data.width() as usize;
        let height = image_data.height() as usize;
        let source_image = ColorImage { width, height, pixels: data.to_vec() };

        Self {
            width,
            height,
            source_image: Some(source_image),
            clusters: None,
            counter: 0,
            mode: path_simplify_mode(&options.mode),
            filter_speckle: options.filter_speckle,
            svg: Svg::new(),
        }
    }

    pub fn init(&mut self) {
        let image = self.source_image.take().expect("init() called twice");

        // HIERARCHICAL_MAX's stage 2 (see visioncortex's
        // color_clusters/builder.rs upstream) merges small clusters into a
        // larger neighbor's *hierarchy* without moving their pixels: the
        // parent cluster's `indices` (used by to_compound_path() for the
        // traced geometry) end up cloned to include the child's pixels,
        // while the parent's own `residue_color()` stays correctly
        // unmixed. So every cluster reports its true, unmixed color, but a
        // large cluster's traced *shape* can still fully cover a smaller
        // shape nested inside its hierarchy — confirmed by debug logging:
        // summed cluster areas were 1.48x the image's total pixel count on
        // a test image, and re-running the exact same HIERARCHICAL_MAX
        // pass on an already pixel-perfect flattened image reproduced
        // identical (still-wrong) areas, proving the hierarchy is rebuilt
        // every time, not resolved by flattening alone.
        //
        // The fix: flatten pass 1's hierarchy into a plain image via
        // to_color_image() (which does correctly resolve pixel ownership,
        // verified by direct pixel sampling), then run pass 2 with
        // hierarchical: 0 — this skips stage 2 entirely (see
        // BuilderImpl::tick upstream, `if self.hierarchical != 0 { stage 2
        // } else { stage_1_output() }`), so pass 2's output is stage 1's
        // flat, non-overlapping flood-fill result with no further
        // hierarchy-driven cloning.
        let first_pass = cluster_pass(image, self.filter_speckle, visioncortex::color_clusters::HIERARCHICAL_MAX);
        let flattened = first_pass.view().to_color_image();
        self.clusters = Some(cluster_pass(flattened, 0, 0));
    }

    pub fn tick(&mut self) -> bool {
        let clusters = self.clusters.as_ref().expect("init() must run before tick()");
        let view = clusters.view();

        if self.counter >= view.clusters_output.len() {
            return true;
        }

        let cluster = view.get_cluster(view.clusters_output[self.counter]);
        let paths = cluster.to_compound_path(
            &view,
            false,
            self.mode,
            CORNER_THRESHOLD_RAD,
            LENGTH_THRESHOLD,
            MAX_ITERATIONS,
            SPLICE_THRESHOLD_RAD,
        );
        let color = cluster.residue_color();
        self.svg.add_path(&paths, &color, color.a, Some(PATH_PRECISION));

        self.counter += 1;
        self.counter >= view.clusters_output.len()
    }

    #[wasm_bindgen(js_name = getResult)]
    pub fn get_result(&self) -> String {
        self.svg.get_svg_string(self.width, self.height)
    }

    pub fn free(self) {}
}
