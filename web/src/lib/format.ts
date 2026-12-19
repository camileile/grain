// Valores exibidos como no guia: vírgula decimal e sinal explícito.

export function signed(value: number, decimals = 0): string {
  const abs = Math.abs(value).toFixed(decimals).replace('.', ',')
  if (value > 0) return `+${abs}`
  if (value < 0) return `-${abs}`
  return abs
}

export function dimensions(width: number, height: number): string {
  return `${width} × ${height}`
}
