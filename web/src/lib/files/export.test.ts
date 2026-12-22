import { describe, expect, it } from 'vitest'
import { exportName } from './export'

describe('exportName', () => {
  it('troca a extensão e acrescenta -grain', () => {
    expect(exportName('farol.jpg')).toBe('farol-grain.png')
    expect(exportName('farol.jpg', 'webp')).toBe('farol-grain.webp')
  })

  it('remove só a última extensão', () => {
    expect(exportName('praia.2026.jpeg')).toBe('praia.2026-grain.png')
  })

  it('funciona sem extensão ou sem nome', () => {
    expect(exportName('farol')).toBe('farol-grain.png')
    expect(exportName('.png')).toBe('foto-grain.png')
  })
})
