// Imagem de exemplo: a paisagem do farol desenhada no Canvas, na paleta da ilustração.
// Por ser gerada no código, não depende de direitos de uso de foto.

const CEU = '#ee8551'
const SOL = '#fce9be'
const AMEIXA = '#2b2329'
const MORRO_LONGE = '#d9683f'
const MORRO_PERTO = '#b84f33'

export const SAMPLE_NAME = 'farol.png'
export const SAMPLE_WIDTH = 1200
export const SAMPLE_HEIGHT = 600

function ridge(
  ctx: CanvasRenderingContext2D,
  color: string,
  points: [number, number][],
) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(0, SAMPLE_HEIGHT)
  for (const [x, y] of points) ctx.lineTo(x, y)
  ctx.lineTo(SAMPLE_WIDTH, SAMPLE_HEIGHT)
  ctx.closePath()
  ctx.fill()
}

export function drawSample(): ImageData {
  const canvas = document.createElement('canvas')
  canvas.width = SAMPLE_WIDTH
  canvas.height = SAMPLE_HEIGHT
  const ctx = canvas.getContext('2d')!

  // Céu e sol
  ctx.fillStyle = CEU
  ctx.fillRect(0, 0, SAMPLE_WIDTH, SAMPLE_HEIGHT)
  ctx.fillStyle = SOL
  ctx.beginPath()
  ctx.arc(860, 250, 110, 0, Math.PI * 2)
  ctx.fill()

  // Morros em camadas
  ridge(ctx, MORRO_LONGE, [
    [0, 360], [180, 300], [330, 340], [520, 270], [700, 330], [900, 300], [1200, 350],
  ])
  ridge(ctx, MORRO_PERTO, [
    [0, 420], [220, 380], [420, 410], [640, 360], [880, 400], [1200, 380],
  ])

  // Farol
  ctx.fillStyle = AMEIXA
  ctx.fillRect(300, 260, 34, 200)
  ctx.beginPath()
  ctx.moveTo(290, 262)
  ctx.lineTo(317, 226)
  ctx.lineTo(344, 262)
  ctx.closePath()
  ctx.fill()

  // Primeiro plano
  ridge(ctx, AMEIXA, [
    [0, 470], [260, 450], [560, 480], [900, 470], [1200, 490],
  ])

  // Grão leve, com semente fixa para a imagem sair sempre igual
  const image = ctx.getImageData(0, 0, SAMPLE_WIDTH, SAMPLE_HEIGHT)
  let seed = 2026
  for (let i = 0; i < image.data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0
    const noise = ((seed >>> 24) - 128) / 16
    image.data[i] += noise
    image.data[i + 1] += noise
    image.data[i + 2] += noise
  }
  return image
}
