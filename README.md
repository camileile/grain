# Grain.

Da foto ao efeito de filme, direto no navegador.

O Grain transforma fotos em estéticas de filme e pixel art sem enviar o arquivo para um servidor. A interface é feita em Svelte e o motor que mexe nos pixels é escrito em Rust e compilado para WebAssembly.

`RUST / WEBASSEMBLY / SVELTE / CANVAS`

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

A foto fica só na memória da aba. Nada é enviado para servidor e o arquivo exportado sai sem os dados de localização da câmera.

## Estrutura

```
web/     interface em Svelte, Canvas e Worker
engine/  biblioteca Rust e integração com Wasm
tests/   cenários de navegador e imagens de comparação
docs/    decisões técnicas, medições e créditos
```

## Licença

[MIT](LICENSE)
