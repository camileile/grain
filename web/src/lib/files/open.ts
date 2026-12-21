// Abre um arquivo escolhido pela pessoa: valida, decodifica e devolve os pixels em RGBA.
// Nada sai da aba: o navegador decodifica a imagem localmente.
import { checkSize, validateBytes } from './validate'

export interface OpenedImage {
  name: string
  pixels: ImageData
}

export type OpenResult = { ok: true; image: OpenedImage } | { ok: false; message: string }

export type Orientation = 'paisagem' | 'retrato' | 'quadrada'

export function orientation(width: number, height: number): Orientation {
  if (width > height) return 'paisagem'
  if (height > width) return 'retrato'
  return 'quadrada'
}

function toImageData(bitmap: ImageBitmap): ImageData {
  const canvas = document.createElement('canvas')
  canvas.width = bitmap.width
  canvas.height = bitmap.height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(bitmap, 0, 0)
  return ctx.getImageData(0, 0, bitmap.width, bitmap.height)
}

export async function openFile(file: File): Promise<OpenResult> {
  const sizeError = checkSize(file.name, file.size)
  if (sizeError) return { ok: false, message: sizeError }

  const bytes = new Uint8Array(await file.arrayBuffer())
  const validation = validateBytes(file.name, bytes)
  if (!validation.ok) return validation

  let bitmap: ImageBitmap
  try {
    // A orientação informada pela câmera (EXIF) é aplicada aqui, uma única vez.
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    return {
      ok: false,
      message: `Não foi possível abrir ${file.name}. O arquivo pode estar danificado. Tente outra cópia.`,
    }
  }

  try {
    return { ok: true, image: { name: file.name, pixels: toImageData(bitmap) } }
  } finally {
    bitmap.close()
  }
}
