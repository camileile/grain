// Lê formato, dimensões e animação pelos primeiros bytes, antes da decodificação completa.

export type Format = 'jpeg' | 'png' | 'webp' | 'gif' | 'heic' | 'avif' | 'unknown'

export interface Header {
  format: Format
  width?: number
  height?: number
  animated?: boolean
}

function ascii(bytes: Uint8Array, start: number, length: number): string {
  return String.fromCharCode(...bytes.subarray(start, start + length))
}

function u16be(b: Uint8Array, i: number) {
  return (b[i] << 8) | b[i + 1]
}

function u32be(b: Uint8Array, i: number) {
  return ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0
}

function u24le(b: Uint8Array, i: number) {
  return b[i] | (b[i + 1] << 8) | (b[i + 2] << 16)
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
const HEIC_BRANDS = ['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis', 'mif1', 'msf1']

export function detectFormat(b: Uint8Array): Format {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpeg'
  if (b.length >= 8 && PNG_SIGNATURE.every((v, i) => b[i] === v)) return 'png'
  if (b.length >= 12 && ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 4) === 'WEBP') return 'webp'
  if (b.length >= 6 && ascii(b, 0, 4) === 'GIF8') return 'gif'
  if (b.length >= 12 && ascii(b, 4, 4) === 'ftyp') {
    const brand = ascii(b, 8, 4)
    if (brand === 'avif' || brand === 'avis') return 'avif'
    if (HEIC_BRANDS.includes(brand)) return 'heic'
  }
  return 'unknown'
}

function readPng(b: Uint8Array): Header {
  const header: Header = { format: 'png', animated: false }
  let i = 8
  while (i + 8 <= b.length) {
    const length = u32be(b, i)
    const type = ascii(b, i + 4, 4)
    if (type === 'IHDR' && i + 16 <= b.length) {
      header.width = u32be(b, i + 8)
      header.height = u32be(b, i + 12)
    } else if (type === 'acTL') {
      header.animated = true
    } else if (type === 'IDAT' || type === 'IEND') {
      break
    }
    i += 12 + length
  }
  return header
}

function readJpeg(b: Uint8Array): Header {
  const header: Header = { format: 'jpeg', animated: false }
  let i = 2
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) break
    const marker = b[i + 1]
    if (marker === 0xff) {
      i += 1
      continue
    }
    // Marcadores sem segmento
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
      i += 2
      continue
    }
    const isFrame =
      marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc
    if (isFrame && i + 9 <= b.length) {
      header.height = u16be(b, i + 5)
      header.width = u16be(b, i + 7)
      break
    }
    i += 2 + u16be(b, i + 2)
  }
  return header
}

function readWebp(b: Uint8Array): Header {
  const header: Header = { format: 'webp', animated: false }
  const chunk = ascii(b, 12, 4)
  if (chunk === 'VP8 ' && b.length >= 30) {
    header.width = (b[26] | (b[27] << 8)) & 0x3fff
    header.height = (b[28] | (b[29] << 8)) & 0x3fff
  } else if (chunk === 'VP8L' && b.length >= 25) {
    header.width = 1 + (((b[22] & 0x3f) << 8) | b[21])
    header.height = 1 + (((b[24] & 0x0f) << 10) | (b[23] << 2) | ((b[22] & 0xc0) >> 6))
  } else if (chunk === 'VP8X' && b.length >= 30) {
    header.animated = (b[20] & 0x02) !== 0
    header.width = 1 + u24le(b, 24)
    header.height = 1 + u24le(b, 27)
  }
  return header
}

export function readHeader(bytes: Uint8Array): Header {
  const format = detectFormat(bytes)
  switch (format) {
    case 'png':
      return readPng(bytes)
    case 'jpeg':
      return readJpeg(bytes)
    case 'webp':
      return readWebp(bytes)
    default:
      return { format }
  }
}
