import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [svelte()],
  server: {
    // O pacote Wasm é gerado em ../engine/pkg, fora da pasta web/.
    fs: { allow: ['..'] },
  },
})
