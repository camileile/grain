//! Ponte com o JavaScript. Cada função valida o buffer antes de mexer nos pixels.

use wasm_bindgen::prelude::*;

use crate::{filters, image};

fn check(pixels: &[u8], width: u32, height: u32) -> Result<(), JsError> {
    image::validate(width, height, pixels.len()).map_err(|e| JsError::new(&e.to_string()))
}

/// Converte a imagem RGBA para preto e branco, no próprio buffer.
#[wasm_bindgen]
pub fn grayscale(pixels: &mut [u8], width: u32, height: u32) -> Result<(), JsError> {
    check(pixels, width, height)?;
    filters::grayscale(pixels);
    Ok(())
}
