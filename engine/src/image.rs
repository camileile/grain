use std::fmt;

/// Lado máximo aceito, em pixels.
pub const MAX_SIDE: u32 = 8192;

/// Total máximo de pixels (12 MP).
pub const MAX_PIXELS: u64 = 12_000_000;

/// Bytes por pixel em RGBA.
pub const CHANNELS: usize = 4;

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum ImageError {
    EmptyDimensions,
    SideTooLarge { width: u32, height: u32 },
    TooManyPixels { pixels: u64 },
    BufferSize { expected: usize, actual: usize },
}

impl fmt::Display for ImageError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            ImageError::EmptyDimensions => {
                write!(f, "largura e altura precisam ser maiores que zero")
            }
            ImageError::SideTooLarge { width, height } => write!(
                f,
                "{width} × {height} passa do limite de {MAX_SIDE} px por lado"
            ),
            ImageError::TooManyPixels { pixels } => {
                write!(f, "{pixels} pixels passam do limite de {MAX_PIXELS}")
            }
            ImageError::BufferSize { expected, actual } => {
                write!(f, "buffer com {actual} bytes; o esperado eram {expected}")
            }
        }
    }
}

impl std::error::Error for ImageError {}

/// Confere dimensões e tamanho do buffer antes de qualquer filtro.
pub fn validate(width: u32, height: u32, len: usize) -> Result<(), ImageError> {
    if width == 0 || height == 0 {
        return Err(ImageError::EmptyDimensions);
    }
    if width > MAX_SIDE || height > MAX_SIDE {
        return Err(ImageError::SideTooLarge { width, height });
    }
    let pixels = width as u64 * height as u64;
    if pixels > MAX_PIXELS {
        return Err(ImageError::TooManyPixels { pixels });
    }
    let expected = pixels as usize * CHANNELS;
    if len != expected {
        return Err(ImageError::BufferSize {
            expected,
            actual: len,
        });
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn aceita_buffer_do_tamanho_certo() {
        assert_eq!(validate(2, 3, 2 * 3 * 4), Ok(()));
    }

    #[test]
    fn recusa_dimensao_zero() {
        assert_eq!(validate(0, 10, 0), Err(ImageError::EmptyDimensions));
    }

    #[test]
    fn recusa_lado_acima_do_limite() {
        assert!(matches!(
            validate(MAX_SIDE + 1, 1, (MAX_SIDE as usize + 1) * 4),
            Err(ImageError::SideTooLarge { .. })
        ));
    }

    #[test]
    fn recusa_mais_de_12_megapixels() {
        let (w, h) = (4000, 3001);
        assert!(matches!(
            validate(w, h, w as usize * h as usize * 4),
            Err(ImageError::TooManyPixels { .. })
        ));
    }

    #[test]
    fn recusa_buffer_incompleto() {
        assert_eq!(
            validate(2, 2, 15),
            Err(ImageError::BufferSize {
                expected: 16,
                actual: 15
            })
        );
    }
}
