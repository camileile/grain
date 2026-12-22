// Gera a cópia final a partir dos pixels editados e inicia o download.
// O arquivo nasce do Canvas, então não leva os metadados da foto de origem.

/** farol.jpg vira farol-grain.png. */
export function exportName(name: string, extension = 'png'): string {
  const base = name.replace(/\.[^.]*$/, '').trim()
  return `${base || 'foto'}-grain.${extension}`
}

export async function encodePng(pixels: ImageData): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = pixels.width
  canvas.height = pixels.height
  canvas.getContext('2d')!.putImageData(pixels, 0, 0)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob || blob.type !== 'image/png') {
    throw new Error('O navegador não conseguiu gerar o PNG.')
  }
  return blob
}

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  // Libera a URL depois que o navegador iniciou o download.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
