import { describe, expect, it } from 'vitest'
import { detectFormat, readHeader } from './header'
import { checkSize, MAX_BYTES, validateBytes } from './validate'

// Cabeçalhos mínimos montados à mão para cada formato.

const bytes = (...parts: (number[] | string)[]) =>
  new Uint8Array(
    parts.flatMap((p) => (typeof p === 'string' ? [...p].map((c) => c.charCodeAt(0)) : p)),
  )

const be32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]
const be16 = (n: number) => [(n >>> 8) & 255, n & 255]
const le24 = (n: number) => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255]
const le16 = (n: number) => [n & 255, (n >>> 8) & 255]

function chunk(type: string, data: number[]) {
  return [...be32(data.length), ...bytes(type), ...data, 0, 0, 0, 0]
}

function png(width: number, height: number, animated = false) {
  return bytes(
    [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
    chunk('IHDR', [...be32(width), ...be32(height), 8, 6, 0, 0, 0]),
    animated ? chunk('acTL', [...be32(2), ...be32(0)]) : [],
    chunk('IDAT', [0]),
  )
}

function jpeg(width: number, height: number) {
  const app0 = [0xff, 0xe0, ...be16(16), ...bytes('JFIF\0'), 1, 1, 0, 0, 1, 0, 1, 0, 0]
  const exifPadding = [0xff, 0xe1, ...be16(1002), ...new Array(1000).fill(0)]
  const sof0 = [0xff, 0xc0, ...be16(17), 8, ...be16(height), ...be16(width), 3]
  return bytes([0xff, 0xd8], app0, exifPadding, sof0, new Array(9).fill(0))
}

function webpVp8x(width: number, height: number, animated = false) {
  const flags = animated ? 0x02 : 0
  return bytes(
    'RIFF',
    [0, 0, 0, 0],
    'WEBPVP8X',
    [10, 0, 0, 0, flags, 0, 0, 0],
    le24(width - 1),
    le24(height - 1),
  )
}

function webpLossy(width: number, height: number) {
  return bytes(
    'RIFF',
    [0, 0, 0, 0],
    'WEBPVP8 ',
    [0, 0, 0, 0],
    [0, 0, 0, 0x9d, 0x01, 0x2a],
    le16(width),
    le16(height),
  )
}

function webpLossless(width: number, height: number) {
  const w = width - 1
  const h = height - 1
  return bytes('RIFF', [0, 0, 0, 0], 'WEBPVP8L', [0, 0, 0, 0, 0x2f], [
    w & 0xff,
    ((w >> 8) & 0x3f) | ((h & 0x03) << 6),
    (h >> 2) & 0xff,
    (h >> 10) & 0x0f,
  ])
}

describe('detectFormat', () => {
  it('reconhece os formatos pela assinatura, não pelo nome', () => {
    expect(detectFormat(png(1, 1))).toBe('png')
    expect(detectFormat(jpeg(1, 1))).toBe('jpeg')
    expect(detectFormat(webpVp8x(1, 1))).toBe('webp')
    expect(detectFormat(bytes('GIF89a'))).toBe('gif')
    expect(detectFormat(bytes([0, 0, 0, 24], 'ftypheic'))).toBe('heic')
    expect(detectFormat(bytes([0, 0, 0, 24], 'ftypavif'))).toBe('avif')
    expect(detectFormat(bytes('texto qualquer'))).toBe('unknown')
  })
})

describe('readHeader', () => {
  it('lê as dimensões do PNG no IHDR', () => {
    expect(readHeader(png(1200, 600))).toMatchObject({ width: 1200, height: 600, animated: false })
  })

  it('encontra o SOF do JPEG depois de segmentos grandes', () => {
    expect(readHeader(jpeg(4000, 3000))).toMatchObject({ width: 4000, height: 3000 })
  })

  it('lê WebP com perdas, sem perdas e estendido', () => {
    expect(readHeader(webpLossy(640, 480))).toMatchObject({ width: 640, height: 480 })
    expect(readHeader(webpLossless(1201, 601))).toMatchObject({ width: 1201, height: 601 })
    expect(readHeader(webpVp8x(8192, 1000))).toMatchObject({ width: 8192, height: 1000 })
  })

  it('detecta animação em PNG e WebP', () => {
    expect(readHeader(png(10, 10, true)).animated).toBe(true)
    expect(readHeader(webpVp8x(10, 10, true)).animated).toBe(true)
  })
})

describe('checkSize', () => {
  it('aceita até 20 MB', () => {
    expect(checkSize('farol.jpg', MAX_BYTES)).toBeNull()
  })

  it('recusa arquivo vazio ou grande demais', () => {
    expect(checkSize('farol.jpg', 0)).toBe('farol.jpg está vazio. Escolha outra foto.')
    expect(checkSize('farol.jpg', 25 * 1024 * 1024)).toBe(
      'farol.jpg tem 25 MB. O limite é 20 MB. Reduza a foto e tente de novo.',
    )
  })
})

describe('validateBytes', () => {
  it('aceita uma foto de 12 MP', () => {
    const result = validateBytes('farol.jpg', jpeg(4000, 3000))
    expect(result).toEqual({
      ok: true,
      header: { format: 'jpeg', width: 4000, height: 3000, animated: false },
    })
  })

  it('explica a recusa de HEIC', () => {
    expect(validateBytes('IMG_0001.HEIC', bytes([0, 0, 0, 24], 'ftypheic'))).toEqual({
      ok: false,
      message: 'HEIC não é aceito. Converta para JPEG ou PNG e tente de novo.',
    })
  })

  it('recusa imagens animadas', () => {
    const result = validateBytes('loop.webp', webpVp8x(100, 100, true))
    expect(result.ok).toBe(false)
    expect(!result.ok && result.message).toMatch(/^WebP animado não é aceito/)
  })

  it('recusa arquivo com extensão de imagem mas outro conteúdo', () => {
    const result = validateBytes('falso.jpg', bytes('%PDF-1.7'))
    expect(!result.ok && result.message).toBe(
      'falso.jpg não é JPEG, PNG nem WebP, ou está danificado. Escolha outro arquivo.',
    )
  })

  it('recusa lado acima de 8.192 px', () => {
    const result = validateBytes('panorama.png', png(9000, 1000))
    expect(!result.ok && result.message).toBe(
      'A foto tem 9.000 × 1.000 px. O limite é 8.192 px por lado. Reduza a foto e tente de novo.',
    )
  })

  it('recusa mais de 12 MP', () => {
    const result = validateBytes('grande.jpg', jpeg(6000, 4000))
    expect(!result.ok && result.message).toBe(
      'A foto tem 24 MP (6.000 × 4.000). O limite é 12 MP. Reduza a foto e tente de novo.',
    )
  })

  it('recusa cabeçalho cortado', () => {
    const result = validateBytes('cortado.png', png(10, 10).subarray(0, 12))
    expect(!result.ok && result.message).toMatch(/^Não foi possível ler as dimensões/)
  })
})
