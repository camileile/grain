//! Filtros aplicados direto no buffer RGBA.

use crate::image::CHANNELS;

// Pesos de luminância Rec. 709, em inteiros que somam 2^16.
const WEIGHT_R: u32 = 13933; // 0,2126
const WEIGHT_G: u32 = 46871; // 0,7152
const WEIGHT_B: u32 = 4732; // 0,0722

/// Luminância de um pixel, de 0 a 255.
pub fn luma(r: u8, g: u8, b: u8) -> u8 {
    let sum = WEIGHT_R * r as u32 + WEIGHT_G * g as u32 + WEIGHT_B * b as u32;
    ((sum + (1 << 15)) >> 16) as u8
}

/// Converte para preto e branco mantendo o alfa.
pub fn grayscale(pixels: &mut [u8]) {
    let (pixels, _) = pixels.as_chunks_mut::<CHANNELS>();
    for [r, g, b, _] in pixels {
        let y = luma(*r, *g, *b);
        *r = y;
        *g = y;
        *b = y;
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pesos_somam_um() {
        assert_eq!(WEIGHT_R + WEIGHT_G + WEIGHT_B, 1 << 16);
    }

    #[test]
    fn preto_e_branco_ficam_iguais() {
        assert_eq!(luma(0, 0, 0), 0);
        assert_eq!(luma(255, 255, 255), 255);
    }

    #[test]
    fn cinza_nao_muda() {
        for v in [1, 64, 128, 200, 254] {
            assert_eq!(luma(v, v, v), v);
        }
    }

    #[test]
    fn verde_e_mais_claro_que_vermelho_e_azul() {
        assert_eq!(luma(255, 0, 0), 54);
        assert_eq!(luma(0, 255, 0), 182);
        assert_eq!(luma(0, 0, 255), 18);
    }

    #[test]
    fn preserva_alfa() {
        let mut pixels = [255, 87, 34, 0, 24, 24, 24, 128, 242, 239, 231, 255];
        grayscale(&mut pixels);
        assert_eq!([pixels[3], pixels[7], pixels[11]], [0, 128, 255]);
    }

    #[test]
    fn laranja_da_marca_vira_cinza() {
        let mut pixel = [0xff, 0x57, 0x22, 255];
        grayscale(&mut pixel);
        assert_eq!(pixel, [119, 119, 119, 255]);
    }
}
