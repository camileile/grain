// Carrega o motor WebAssembly uma única vez e expõe os filtros para a interface.
import init, * as wasm from '../../../engine/pkg/grain_engine.js'

let ready: Promise<unknown> | null = null

export function loadEngine(): Promise<unknown> {
  ready ??= init()
  return ready
}

/** Aplica preto e branco numa cópia e devolve a nova ImageData. */
export async function grayscale(source: ImageData): Promise<ImageData> {
  await loadEngine()
  const out = new ImageData(new Uint8ClampedArray(source.data), source.width, source.height)
  const bytes = new Uint8Array(out.data.buffer)
  wasm.grayscale(bytes, out.width, out.height)
  return out
}
