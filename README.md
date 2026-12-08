# Samy Social Media — site

Site estático (HTML + CSS + JavaScript), sem etapa de build. O 3D usa Three.js via CDN e só é baixado quando o visitante chega perto do Estúdio 3D.

## Rodar localmente

Os módulos JavaScript não funcionam abrindo o arquivo direto (`file://`). Use um servidor:

```bash
python -m http.server 8000
# ou: npx serve .
```

Abra http://localhost:8000. Para publicar, envie a pasta inteira para qualquer hospedagem estática (Netlify, Vercel, GitHub Pages, Hostinger…).

## Onde editar

Tudo que muda o conteúdo fica em **`js/config.js`**:

| O quê | Onde |
|---|---|
| WhatsApp, Instagram, e-mail | `CONTACT` (**obrigatório**: hoje estão com valores de exemplo) |
| Trabalhos do portfólio | `PORTFOLIO`: adicione `src` com a imagem/vídeo real e o selo "Demonstração" some |
| Produtos 3D | `MODELS`: preencha `glb` com o caminho do modelo |
| Artes aplicadas no 3D | `ARTS`: troque `demo` por `src: 'assets/artes/minha-arte.png'` |

Fotos de Samy: em `index.html`, procure `espaço para foto de Samy` e troque o bloco pela `<img>` indicada no comentário ao lado.

## Mídia: tamanhos recomendados

- Fotos do portfólio: WebP, 1600 px no lado maior, qualidade ~80 (fica com 150–300 KB).
- Vídeos: MP4 H.264, 1080p, com um `poster` em WebP.
- Artes para os produtos 3D: PNG com fundo transparente, quadrado, 2048 × 2048.

## Modelos 3D (GLB/GLTF)

Sem arquivos, o estúdio usa modelos procedurais embutidos (camisa, caneca, embalagem, cartão), que já aceitam qualquer arte.
Para usar um modelo realista:

1. Exporte um `.glb` (Blender: File → Export → glTF 2.0, formato GLB). O modelo deve ficar abaixo de ~3 MB.
2. No Blender, nomeie o material da área de impressão como **`estampa`**. A arte selecionada é aplicada nele (UVs devem cobrir a área de impressão, de 0 a 1).
3. Salve em `assets/models/` e indique o caminho em `MODELS`, por exemplo: `glb: 'assets/models/camisa.glb'`.

O tamanho e a posição são normalizados automaticamente. Se o arquivo falhar, o modelo embutido é usado no lugar.

## Desempenho e acessibilidade

- O Three.js só carrega perto da seção 3D e só renderiza enquanto ela está visível.
- Em aparelhos sem WebGL, com pouca memória ou com economia de dados ativada, abre a **versão leve** (prévia 2D da arte). O visitante pode alternar entre as duas.
- Respeita "reduzir movimento" do sistema. Tem navegação por teclado, foco visível, lightbox com Esc e setas.
- O formulário não precisa de servidor: monta a mensagem e abre o WhatsApp (ou o e-mail) já preenchido.
