<script lang="ts">
  // Aviso de erro sobre a prévia. Diz o motivo e como corrigir; some ao fechar.
  let { message, onclose }: { message: string; onclose: () => void } = $props()
</script>

<div class="notice" role="alert">
  <span class="rotulo label">Erro</span>
  <p>{message}</p>
  <button onclick={onclose}>Fechar</button>
</div>

<style>
  .notice {
    display: flex;
    align-items: baseline;
    gap: var(--space-4);
    padding: var(--space-3) var(--space-4);
    border: 1px solid var(--color-destaque);
    border-radius: var(--radius-md);
    background: var(--color-fundo);
  }

  .label {
    color: var(--color-destaque);
    flex-shrink: 0;
  }

  p {
    margin: 0;
    flex: 1;
  }

  button {
    flex-shrink: 0;
    border: none;
    background: none;
    padding: var(--space-1) var(--space-2);
    font-weight: 600;
    cursor: pointer;
    border-radius: var(--radius-sm);
  }

  button:hover {
    background: var(--color-painel);
  }
</style>
