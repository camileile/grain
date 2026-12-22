import { describe, expect, it } from 'vitest'
import { previewSize } from './preview'

describe('previewSize', () => {
  it('reduz o lado maior para 1.280 px', () => {
    expect(previewSize(4000, 3000)).toEqual({ width: 1280, height: 960 })
    expect(previewSize(3000, 4000)).toEqual({ width: 960, height: 1280 })
  })

  it('não amplia fotos menores', () => {
    expect(previewSize(1200, 600)).toEqual({ width: 1200, height: 600 })
    expect(previewSize(1280, 1280)).toEqual({ width: 1280, height: 1280 })
  })

  it('mantém pelo menos 1 px em imagens muito estreitas', () => {
    expect(previewSize(8192, 1)).toEqual({ width: 1280, height: 1 })
  })
})
