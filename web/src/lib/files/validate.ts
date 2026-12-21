// Limites de entrada e mensagens de recusa. Cada mensagem diz o motivo e como corrigir.
import { readHeader, type Header } from './header'

export const MAX_BYTES = 20 * 1024 * 1024
export const MAX_PIXELS = 12_000_000
export const MAX_SIDE = 8192
export const ACCEPT = 'image/jpeg,image/png,image/webp'

const number = new Intl.NumberFormat('pt-BR')
const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })

export type Validation =
  | { ok: true; header: Required<Pick<Header, 'width' | 'height'>> & Header }
  | { ok: false; message: string }

function fail(message: string): Validation {
  return { ok: false, message }
}

export function megabytes(bytes: number): string {
  return `${decimal.format(bytes / (1024 * 1024))} MB`
}

/** Confere o tamanho do arquivo antes de lê-lo. */
export function checkSize(name: string, size: number): string | null {
  if (size === 0) return `${name} está vazio. Escolha outra foto.`
  if (size > MAX_BYTES) {
    return `${name} tem ${megabytes(size)}. O limite é 20 MB. Reduza a foto e tente de novo.`
  }
  return null
}

/** Confere assinatura, animação e dimensões a partir dos bytes do arquivo. */
export function validateBytes(name: string, bytes: Uint8Array): Validation {
  const header = readHeader(bytes)

  switch (header.format) {
    case 'heic':
      return fail('HEIC não é aceito. Converta para JPEG ou PNG e tente de novo.')
    case 'avif':
      return fail('AVIF não é aceito. Converta para JPEG, PNG ou WebP e tente de novo.')
    case 'gif':
      return fail('GIF não é aceito. Use uma imagem estática em JPEG, PNG ou WebP.')
    case 'unknown':
      return fail(
        `${name} não é JPEG, PNG nem WebP, ou está danificado. Escolha outro arquivo.`,
      )
  }

  if (header.animated) {
    const kind = header.format === 'png' ? 'PNG animado (APNG)' : 'WebP animado'
    return fail(`${kind} não é aceito. Use uma imagem estática em JPEG, PNG ou WebP.`)
  }

  const { width, height } = header
  if (!width || !height) {
    return fail(`Não foi possível ler as dimensões de ${name}. O arquivo pode estar danificado.`)
  }

  const size = `${number.format(width)} × ${number.format(height)}`
  if (width > MAX_SIDE || height > MAX_SIDE) {
    return fail(
      `A foto tem ${size} px. O limite é ${number.format(MAX_SIDE)} px por lado. Reduza a foto e tente de novo.`,
    )
  }

  const pixels = width * height
  if (pixels > MAX_PIXELS) {
    return fail(
      `A foto tem ${decimal.format(pixels / 1_000_000)} MP (${size}). O limite é 12 MP. Reduza a foto e tente de novo.`,
    )
  }

  return { ok: true, header: { ...header, width, height } }
}
