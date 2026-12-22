# Grain.

Da foto ao efeito de filme, direto no navegador.

O Grain é um editor de fotos em desenvolvimento. A interface em Svelte desenha a prévia no Canvas e um motor em Rust compilado para WebAssembly processa os pixels no navegador.

`RUST / WEBASSEMBLY / SVELTE / CANVAS`

![Grain com a cena farol.png no Canvas e os ajustes à direita.](docs/interface.jpg)

## Do farol colorido à escala de cinza

Comece por **Usar imagem de exemplo**. A cena do farol é desenhada no próprio navegador, então dá para testar a prévia sem escolher um arquivo pessoal.

1. [App.svelte](web/src/App.svelte) guarda os pixels originais e redesenha o Canvas quando o modo muda.
2. [engine.ts](web/src/lib/engine.ts) inicializa o WebAssembly uma vez e entrega uma cópia da imagem ao filtro.
3. [filters.rs](engine/src/filters.rs) calcula a luminância com pesos inteiros da Rec. 709. Desligar o filtro volta às cores originais.

A régua, a barra de dimensões e a indicação de tempo separam o que muda na imagem do que acontece no motor. O histórico e os demais ajustes ainda estão em desenvolvimento.

**Exportar** repete a edição na resolução original e baixa um PNG: `farol.jpg` vira `farol-grain.png`. Na tela, a edição usa uma prévia de até 1.280 px no lado maior.

## Status

Em desenvolvimento. Ainda não há versão publicada.

## O que vai ter na primeira versão

- Abrir uma imagem JPEG, PNG ou WebP por vez
- Exposição, contraste e saturação
- Grão, pixelização e dithering
- Quatro presets de fábrica: Filme 35, Digicam 2004, Pixel e Fanzine
- Receitas pessoais salvas no navegador
- Comparação antes e depois
- Desfazer, refazer e restaurar
- Exportação local em PNG, JPEG e WebP

## Privacidade

A foto aberta é lida e decodificada no próprio navegador e fica só na memória da aba. Antes de decodificar, o Grain confere o formato pela assinatura do arquivo (JPEG, PNG ou WebP estático), o tamanho (até 20 MB) e as dimensões (até 12 MP e 8.192 px por lado). O PNG exportado é gerado a partir dos pixels editados e não leva os metadados da câmera, como a localização.

## Como rodar

Requisitos: Node 20+, Rust estável com o alvo `wasm32-unknown-unknown` e [wasm-pack](https://github.com/wasm-bindgen/wasm-pack).

```
rustup target add wasm32-unknown-unknown
cd web
npm install
npm run dev
```

`npm run dev` e `npm run build` geram o pacote Wasm em `engine/pkg` antes de iniciar o Vite.

Testes:

```
cd engine && cargo test   # motor em Rust
cd web && npm test        # arquivos, prévia e exportação
```

## Licença

[MIT](LICENSE)
