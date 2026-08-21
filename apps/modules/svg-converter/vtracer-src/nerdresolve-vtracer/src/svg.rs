use visioncortex::{Color, CompoundPath, PointF64};

/// "Dumb" string-only SVG builder — no real DOM elements are touched, so this
/// runs inside a Web Worker (see trace.worker.ts). Ported from vectortracer's
/// svg.rs, extended to carry per-path alpha (vtracer's webapp/svg.rs, which
/// this crate's clustering logic is otherwise ported from, only ever writes
/// solid hex fills via the DOM `style` attribute — it has no alpha story at
/// all because it was never asked to preserve transparency) and to leave the
/// <svg> background untouched instead of defaulting to a hardcoded white
/// rect, so transparent source pixels stay transparent in the output.
pub struct Svg {
    pub paths: Vec<String>,
}

impl Svg {
    pub fn new() -> Self {
        Self { paths: vec![] }
    }

    pub fn add_path(&mut self, paths: &CompoundPath, color: &Color, alpha: u8, precision: Option<u32>) {
        let (string, offset) = paths.to_svg_string(true, PointF64::default(), precision);
        let fill_opacity = if alpha == 255 {
            String::new()
        } else {
            format!(r#" fill-opacity="{:.3}""#, alpha as f64 / 255.0)
        };
        let path = format!(
            r#"<path d="{d}" transform="translate({x},{y})" fill="{fill}"{fill_opacity}/>"#,
            d = &string,
            x = offset.x,
            y = offset.y,
            fill = color.to_hex_string(),
            fill_opacity = fill_opacity
        );
        self.paths.push(path);
    }

    pub fn get_svg_string(&self, width: usize, height: usize) -> String {
        format!(
            r#"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}">{paths}</svg>"#,
            width = width,
            height = height,
            paths = self.paths.join("")
        )
    }
}
