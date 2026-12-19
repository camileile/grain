<script lang="ts">
  // Ajuste com rótulo à esquerda e valor exato em mono à direita.
  let {
    label,
    value = $bindable(0),
    min,
    max,
    step = 1,
    format = (v: number) => String(v),
    disabled = false,
  }: {
    label: string
    value?: number
    min: number
    max: number
    step?: number
    format?: (v: number) => string
    disabled?: boolean
  } = $props()

  const id = $props.id()
  let fill = $derived(((value - min) / (max - min)) * 100)
</script>

<div class={['slider', { disabled }]}>
  <div class="head">
    <label for={id}>{label}</label>
    <output class="valor" for={id}>{format(value)}</output>
  </div>
  <input
    {id}
    type="range"
    {min}
    {max}
    {step}
    {disabled}
    bind:value
    aria-valuetext={format(value)}
    style:--fill="{fill}%"
  />
</div>

<style>
  .slider {
    display: grid;
    gap: var(--space-2);
  }

  .disabled {
    opacity: 0.45;
  }

  .head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
  }

  input {
    appearance: none;
    width: 100%;
    height: 20px;
    margin: 0;
    background: transparent;
    cursor: pointer;
  }

  input:disabled {
    cursor: not-allowed;
  }

  input::-webkit-slider-runnable-track {
    height: 3px;
    border-radius: 2px;
    background: linear-gradient(
      to right,
      var(--color-destaque) var(--fill),
      var(--color-linha) var(--fill)
    );
  }

  input::-moz-range-track {
    height: 3px;
    border-radius: 2px;
    background: var(--color-linha);
  }

  input::-moz-range-progress {
    height: 3px;
    border-radius: 2px;
    background: var(--color-destaque);
  }

  input::-webkit-slider-thumb {
    appearance: none;
    width: 14px;
    height: 14px;
    margin-top: -5.5px;
    border-radius: 50%;
    background: var(--color-destaque);
    border: none;
  }

  input::-moz-range-thumb {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--color-destaque);
    border: none;
  }
</style>
