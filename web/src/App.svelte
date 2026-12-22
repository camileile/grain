<script lang="ts">
  import Signature from './lib/Signature.svelte'
  import Ruler from './lib/Ruler.svelte'
  import Slider from './lib/Slider.svelte'
  import { dimensions, signed } from './lib/format'
  import { drawSample, SAMPLE_NAME } from './lib/sample'
  import { grayscale } from './lib/engine'
  import Notice from './lib/Notice.svelte'
  import { openFile, orientation } from './lib/files/open'
  import { ACCEPT } from './lib/files/validate'
  import { download, encodePng, exportName } from './lib/files/export'
  import { makePreview } from './lib/preview'

  let original = $state.raw<ImageData | null>(null)
  let preview = $state.raw<ImageData | null>(null)
  let fileName = $state('')
  let mono = $state(false)
  let engineMs = $state<number | null>(null)
  let engineError = $state('')
  let canvas = $state<HTMLCanvasElement>()
  let fileInput = $state<HTMLInputElement>()
  let opening = $state('')
  let noticeMessage = $state('')
  let exporting = $state(false)
  let status = $state('')
  let dragDepth = $state(0)
  let dragging = $derived(dragDepth > 0)

  let hasImage = $derived(original !== null)

  // Histórico e ajustes ainda não estão ligados ao motor.
  const controlsReady = false

  function show(pixels: ImageData, name: string) {
    preview = makePreview(pixels)
    original = pixels
    fileName = name
    mono = false
    noticeMessage = ''
    status = ''
  }

  function openSample() {
    show(drawSample(), SAMPLE_NAME)
  }

  // Um erro mantém a foto anterior aberta.
  async function open(file: File) {
    opening = file.name
    noticeMessage = ''
    try {
      const result = await openFile(file)
      if (result.ok) show(result.image.pixels, result.image.name)
      else noticeMessage = result.message
    } finally {
      opening = ''
    }
  }

  /** Aplica os ajustes atuais. Sempre parte dos pixels sem edição. */
  function applyEdits(source: ImageData, applyMono: boolean): Promise<ImageData> {
    return applyMono ? grayscale(source) : Promise.resolve(source)
  }

  // A exportação repete a edição na resolução original, não na da prévia.
  async function exportPhoto() {
    if (!original || exporting) return
    const name = exportName(fileName)
    exporting = true
    noticeMessage = ''
    status = `Exportando ${name}`
    try {
      const edited = await applyEdits(original, mono)
      download(await encodePng(edited), name)
      status = `Pronto. ${name} foi baixado.`
    } catch {
      status = ''
      noticeMessage = `Não foi possível exportar ${name}. A edição continua aberta. Tente de novo.`
    } finally {
      exporting = false
    }
  }

  const carriesFiles = (event: DragEvent) =>
    event.dataTransfer?.types.includes('Files') ?? false

  function onDragEnter(event: DragEvent) {
    if (!carriesFiles(event)) return
    event.preventDefault()
    dragDepth += 1
  }

  function onDragOver(event: DragEvent) {
    if (!carriesFiles(event)) return
    event.preventDefault()
    event.dataTransfer!.dropEffect = 'copy'
  }

  function onDragLeave(event: DragEvent) {
    if (!carriesFiles(event)) return
    dragDepth = Math.max(0, dragDepth - 1)
  }

  function onDrop(event: DragEvent) {
    if (!carriesFiles(event)) return
    event.preventDefault()
    dragDepth = 0
    const files = event.dataTransfer!.files
    if (files.length > 1) {
      noticeMessage = 'Solte uma foto por vez. O Grain edita uma imagem de cada vez.'
      return
    }
    if (files[0]) open(files[0])
  }

  function chooseFile() {
    fileInput?.click()
  }

  function onFileChosen(event: Event) {
    const input = event.currentTarget as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''
    if (file) open(file)
  }

  // Redesenha a prévia sempre a partir dos pixels sem edição.
  $effect(() => {
    const source = preview
    const applyMono = mono
    if (!source || !canvas) return

    let stale = false
    const render = async () => {
      engineError = ''
      let image: ImageData
      const start = performance.now()
      try {
        image = await applyEdits(source, applyMono)
      } catch (error) {
        if (!stale) engineError = error instanceof Error ? error.message : String(error)
        return
      }
      if (stale || !canvas) return
      engineMs = applyMono ? performance.now() - start : null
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

<svelte:window
  ondragenter={onDragEnter}
  ondragover={onDragOver}
  ondragleave={onDragLeave}
  ondrop={onDrop}
/>

<div class="editor">
  <header class="topbar">
    <Signature height={26} />
    <span class="filename valor">{hasImage ? fileName : 'Nenhuma foto'}</span>
    {#if hasImage}
      <button class="ghost" onclick={chooseFile}>Abrir foto</button>
    {/if}
    <input
      bind:this={fileInput}
      type="file"
      accept={ACCEPT}
      onchange={onFileChosen}
      class="visually-hidden"
      tabindex="-1"
      aria-hidden="true"
    />

    <nav class="history" aria-label="Histórico">
      <button class="ghost" disabled={!controlsReady}>Desfazer</button>
      <button class="ghost" disabled={!controlsReady}>Refazer</button>
    </nav>

    <button class="primary export" disabled={!hasImage || exporting} onclick={exportPhoto}>
      Exportar
    </button>
  </header>

  <main class="workspace">
    <section class="stage" aria-label="Prévia">
      <div class={['canvas-area', { dragging }]}>
        {#if dragging}
          <div class="drop-hint" aria-hidden="true">
            <span class="rotulo">Soltar para abrir</span>
          </div>
        {/if}
        {#if noticeMessage}
          <div class="notice-slot">
            <Notice message={noticeMessage} onclose={() => (noticeMessage = '')} />
          </div>
        {/if}
        {#if hasImage}
          <canvas bind:this={canvas} class="preview" aria-label="Prévia de {fileName}"></canvas>
        {:else}
          <div class="welcome">
            <h1 class="display">Grain<span class="dot">.</span></h1>
            <p class="lead">Editar uma foto no navegador sem enviar o arquivo.</p>
            <Ruler />
            <div class="actions">
              <button class="primary" onclick={chooseFile}>Abrir foto</button>
              <button class="secondary" onclick={openSample}>Usar imagem de exemplo</button>
            </div>
            <p class="hint">
              Ou arraste a foto para cá.<br />
              JPEG, PNG ou WebP · até 20 MB · até 12 MP
            </p>
          </div>
        {/if}
      </div>

      <p class="status" role="status">{opening ? `Abrindo ${opening}` : status}</p>

      <footer class="statusbar rotulo">
        <span>Prévia</span>
        <span class="muted valor">
          {preview ? dimensions(preview.width, preview.height) : '—'}
        </span>
        {#if original}
          {#if preview !== original}
            <span>Original</span>
            <span class="muted valor">{dimensions(original.width, original.height)}</span>
          {/if}
          <span class="muted">{orientation(original.width, original.height)}</span>
        {/if}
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
    grid-template-rows: minmax(0, 1fr) auto auto;
    gap: var(--space-2);
    min-height: 0;
  }

  .canvas-area {
    position: relative;
    display: grid;
    grid-template: minmax(0, 1fr) / minmax(0, 1fr);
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

  .canvas-area.dragging {
    outline: 2px dashed var(--color-destaque);
    outline-offset: -2px;
  }

  .drop-hint {
    position: absolute;
    inset: 0;
    place-self: stretch;
    z-index: 2;
    display: grid;
    place-items: center;
    background: color-mix(in srgb, var(--color-fundo) 70%, transparent);
    color: var(--color-destaque);
    pointer-events: none;
  }

  .notice-slot {
    position: absolute;
    top: var(--space-4);
    left: var(--space-4);
    right: var(--space-4);
    z-index: 1;
  }

  .preview {
    grid-area: 1 / 1;
    width: 100%;
    height: 100%;
    min-height: 0;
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

  .status {
    margin: 0;
    min-height: 1.5em;
    font-size: var(--size-valor);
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
