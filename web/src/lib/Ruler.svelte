<script lang="ts">
  // Régua: traços finos com um maior a cada cinco, como a escala de uma lente.
  let { ticks = 41 }: { ticks?: number } = $props()
</script>

<div class="ruler" aria-hidden="true">
  {#each { length: ticks } as _, i (i)}
    <span class={{ major: i % 5 === 0 }}></span>
  {/each}
</div>

<style>
  .ruler {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    height: 16px;
    width: 100%;
  }

  span {
    width: 1px;
    height: 10px;
    background: var(--color-texto-secundario);
    opacity: 0.6;
  }

  span.major {
    height: 16px;
  }
</style>
