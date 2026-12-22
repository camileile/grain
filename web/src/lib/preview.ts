// Prévia reduzida: a edição na tela usa uma cópia menor; a original fica intacta para exportar.

export const PREVIEW_MAX_SIDE = 1280

/** Dimensões da prévia. Mantém a proporção e nunca amplia a foto. */
export function previewSize(width: number, height: number, maxSide = PREVIEW_MAX_SIDE) {
  const scale = Math.min(1, maxSide / Math.max(width, height))
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  }
}

export function makePreview(source: ImageData): ImageData {
  const { width, height } = previewSize(source.width, source.height)
  if (width === source.width && height === source.height) return source

  const full = document.createElement('canvas')
  full.width = source.width
  full.height = source.height
  full.getContext('2d')!.putImageData(source, 0, 0)

  const small = document.createElement('canvas')
  small.width = width
  small.height = height
  const ctx = small.getContext('2d', { willReadFrequently: true })!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(full, 0, 0, width, height)
  return ctx.getImageData(0, 0, width, height)
}
