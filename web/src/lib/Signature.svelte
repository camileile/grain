<script lang="ts">
  import GrainSymbol from './GrainSymbol.svelte'

  // Assinatura horizontal: símbolo + nome, sem o ponto. De 24 a 32 px de altura.
  let { height = 28 }: { height?: number } = $props()
</script>

<span class="signature" style:--h="{height}px">
  <GrainSymbol size={height} />
  <span class="name">Grain</span>
</span>

<style>
  .signature {
    display: inline-flex;
    align-items: center;
    gap: calc(var(--h) * 0.35);
    height: var(--h);
  }

  .name {
    font-family: var(--font-titulo);
    font-weight: 700;
    font-size: calc(var(--h) * 0.8);
    line-height: 1;
    letter-spacing: -0.01em;
  }
</style>
