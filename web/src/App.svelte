<script lang="ts">
  import Signature from './lib/Signature.svelte'
  import Ruler from './lib/Ruler.svelte'
  import Slider from './lib/Slider.svelte'
  import { dimensions, signed } from './lib/format'
  import { drawSample, SAMPLE_NAME } from './lib/sample'
  import { grayscale } from './lib/engine'

  let original = $state.raw<ImageData | null>(null)
  let fileName = $state('')
  let mono = $state(false)
  let engineMs = $state<number | null>(null)
  let engineError = $state('')
  let canvas = $state<HTMLCanvasElement>()

  let hasImage = $derived(original !== null)

  // Histórico, ajustes e exportação ainda não estão ligados ao motor.
  const controlsReady = false

  function openSample() {
    original = drawSample()
    fileName = SAMPLE_NAME
    mono = false
  }

  // Redesenha a prévia sempre a partir do original.
  $effect(() => {
    const source = original
    const applyMono = mono
    if (!source || !canvas) return

    let stale = false
    const render = async () => {
      engineError = ''
      let image = source
      if (applyMono) {
        const start = performance.now()
        try {
          image = await grayscale(source)
        } catch (error) {
          engineError = error instanceof Error ? error.message : String(error)
          return
        }
        engineMs = performance.now() - start
      } else {
        engineMs = null
      }
      if (stale || !canvas) return
      canvas.width = image.width
      canvas.height = image.height
      canvas.getContext('2d')!.putImageData(image, 0, 0)
    }
    render()
    return () => {
      stale = true
    }
  })

  let exposure = $state(0)
  let contrast = $state(0)
  let saturation = $state(0)
  let grain = $state(0)
</script>

<div class="editor">
  <header class="topbar">
    <Signature height={26} />
    <span class="filename valor">{hasImage ? fileName : 'Nenhuma foto'}</span>

    <nav class="history" aria-label="Histórico">
      <button class="ghost" disabled={!controlsReady}>Desfazer</button>
      <button class="ghost" disabled={!controlsReady}>Refazer</button>
    </nav>

    <button class="primary export" disabled={!controlsReady}>Exportar</button>
  </header>

  <main class="workspace">
    <section class="stage" aria-label="Prévia">
      <div class="canvas-area">
        {#if hasImage}
          <canvas bind:this={canvas} class="preview" aria-label="Prévia de {fileName}"></canvas>
        {:else}
          <div class="welcome">
            <h1 class="display">Grain<span class="dot">.</span></h1>
            <p class="lead">Editar uma foto no navegador sem enviar o arquivo.</p>
            <Ruler />
            <div class="actions">
              <button class="primary">Abrir foto</button>
              <button class="secondary" onclick={openSample}>Usar imagem de exemplo</button>
            </div>
            <p class="hint">JPEG, PNG ou WebP · até 20 MB · até 12 MP</p>
          </div>
        {/if}
      </div>

      <footer class="statusbar rotulo">
        <span>Prévia</span>
        <span class="muted valor">
          {original ? dimensions(original.width, original.height) : '—'}
        </span>
        <span class="spacer"></span>
        {#if engineError}
          <span class="error" role="alert">{engineError}</span>
        {:else if engineMs !== null}
          <span class="muted">Motor / <span class="valor">{engineMs.toFixed(1).replace('.', ',')} ms</span></span>
        {/if}
        <span class="muted">Comparar / —</span>
      </footer>
    </section>

    <aside class="panel" aria-labelledby="ajustes-titulo">
      <h2 id="ajustes-titulo">Ajustes</h2>

      <button class="preset" disabled={!controlsReady}>
        <span>Original</span>
        <span class="plus" aria-hidden="true">+</span>
      </button>

      <div class="sliders">
        <Slider
          label="Exposição"
          bind:value={exposure}
          min={-2}
          max={2}
          step={0.1}
          format={(v) => signed(v, 1)}
          disabled={!controlsReady}
        />
        <Slider
          label="Contraste"
          bind:value={contrast}
          min={-100}
          max={100}
          format={(v) => signed(v)}
          disabled={!controlsReady}
        />
        <Slider
          label="Saturação"
          bind:value={saturation}
          min={-100}
          max={100}
          format={(v) => signed(v)}
          disabled={!controlsReady}
        />
        <Slider label="Grão" bind:value={grain} min={0} max={100} disabled={!controlsReady} />
      </div>

      <label class="toggle">
        <input type="checkbox" bind:checked={mono} disabled={!hasImage} />
        <span>Preto e branco</span>
      </label>

      <div class="panel-actions">
        <button class="link" disabled={!controlsReady}>Salvar preset</button>
        <button class="ghost" disabled={!controlsReady}>Restaurar original</button>
      </div>
    </aside>
  </main>
</div>

<style>
  .editor {
    display: grid;
    grid-template-rows: auto 1fr;
    height: 100vh;
    padding: 0 var(--space-5) var(--space-5);
  }

  /* Barra superior */
  .topbar {
    display: flex;
    align-items: center;
    gap: var(--space-5);
    height: 64px;
    border-bottom: 1px solid var(--color-linha);
    margin-bottom: var(--space-5);
  }

  .filename {
    color: var(--color-texto-secundario);
  }

  .history {
    display: flex;
    gap: var(--space-2);
    margin-left: auto;
  }

  .export {
    margin-left: var(--space-5);
  }

  /* Botões */
  button {
    border: none;
    background: none;
    cursor: pointer;
    font-weight: 600;
    border-radius: var(--radius-sm);
    padding: var(--space-2) var(--space-4);
  }

  button:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }

  .primary {
    background: var(--color-acao);
    color: var(--color-acao-texto);
  }

  .primary:disabled {
    background: var(--color-painel);
    color: var(--color-texto-secundario);
    opacity: 1;
  }

  .secondary {
    border: 1px solid var(--color-linha);
    background: var(--color-painel);
  }

  .ghost:not(:disabled):hover,
  .secondary:hover {
    background: var(--color-linha);
  }

  .link {
    padding: 0;
    color: var(--color-destaque);
  }

  /* Área de trabalho */
  .workspace {
    display: grid;
    grid-template-columns: 1fr 300px;
    gap: var(--space-6);
    min-height: 0;
  }

  .stage {
    display: grid;
    grid-template-rows: 1fr auto;
    gap: var(--space-3);
    min-height: 0;
  }

  .canvas-area {
    display: grid;
    place-items: center;
    background: var(--color-painel);
    border-radius: var(--radius-md);
    min-height: 0;
    overflow: hidden;
  }

  .welcome {
    display: grid;
    gap: var(--space-4);
    width: min(520px, 90%);
  }

  .display {
    font-size: clamp(64px, 10vw, var(--size-display));
    font-weight: 700;
    line-height: 0.9;
  }

  .dot {
    color: var(--grain-laranja);
  }

  .lead {
    margin: 0;
    font-size: var(--size-abertura);
    color: var(--color-texto-secundario);
  }

  .actions {
    display: flex;
    gap: var(--space-3);
    margin-top: var(--space-3);
  }

  .hint {
    margin: 0;
    font-family: var(--font-mono);
    font-size: var(--size-valor);
    color: var(--color-texto-secundario);
  }

  .preview {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }

  .error {
    color: var(--color-destaque);
  }

  .toggle {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    cursor: pointer;
  }

  .toggle input {
    accent-color: var(--color-destaque);
    width: 16px;
    height: 16px;
    margin: 0;
  }

  .toggle:has(input:disabled) {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .statusbar {
    display: flex;
    gap: var(--space-4);
    color: var(--color-texto-secundario);
  }

  .spacer {
    flex: 1;
  }

  /* Painel */
  .panel {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  .panel h2 {
    font-size: var(--size-titulo-2);
    font-weight: 500;
  }

  .preset {
    display: flex;
    justify-content: space-between;
    background: var(--color-painel);
    padding: var(--space-3) var(--space-4);
  }

  .plus {
    color: var(--color-destaque);
  }

  .sliders {
    display: grid;
    gap: var(--space-5);
  }

  .panel-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: auto;
  }

  @media (max-width: 800px) {
    .workspace {
      grid-template-columns: 1fr;
    }
  }
</style>
