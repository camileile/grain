//! Motor de imagem do Grain.
//!
//! Recebe pixels em RGBA de 8 bits e devolve o mesmo número de pixels
//! ou um erro identificado. O motor não acessa a rede.

pub mod filters;
pub mod image;

#[cfg(target_arch = "wasm32")]
mod wasm;

pub use image::{ImageError, validate};
