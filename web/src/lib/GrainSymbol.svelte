<script lang="ts">
  // Símbolo de retícula: 21 pontos numa grade 5 × 5, sem os cantos.
  // O raio diminui com a distância ao centro.
  let { size = 24, title = '' }: { size?: number; title?: string } = $props()

  const dots: { cx: number; cy: number; r: number }[] = []
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      const distance = Math.hypot(col - 2, row - 2)
      if (distance > 2.5) continue
      dots.push({
        cx: 10 + col * 10,
        cy: 10 + row * 10,
        r: +(5.2 - 1.15 * distance).toFixed(2),
      })
    }
  }
</script>

<svg
  width={size}
  height={size}
  viewBox="6 6 48 48"
  fill="var(--grain-laranja)"
  role={title ? 'img' : undefined}
  aria-hidden={title ? undefined : 'true'}
>
  {#if title}<title>{title}</title>{/if}
  {#each dots as dot (dot.cx * 100 + dot.cy)}
    <circle cx={dot.cx} cy={dot.cy} r={dot.r} />
  {/each}
</svg>
