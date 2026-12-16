# Daniel RV — Portfolio

Portfolio pessoal construído com [Next.js](https://nextjs.org) (App Router) e Tailwind CSS v4.

## Rotas

- **`/`** — portfolio (tema claro, direção "Case-first"): about, casos, experiência, skills e contato.
- **`/pt`** — a mesma home em português, escrita para buscas como "desenvolvedor em Americana". As duas versões se apontam com `hreflang` (metadata e sitemap) e têm um botão de idioma no cabeçalho. Mudou o texto de uma, mude o da outra.
- **`/labs`** — galeria de landing pages para comércio local. Cada card mostra um poster estático e troca para a página ao vivo (iframe) no hover.
- **`/mabi`** — vitrine da landing page do Açougue Mabi, cliente real. Aparece também como card em destaque no `/labs`. É `noindex` e fica fora do sitemap: o site oficial do cliente vive no repo `iDanielrv/mabi-site`, destinado a `mabicarnes.com.br`. Quando ele estiver no ar, esta rota sai e o card passa a levar para lá.
- **`/management`** — protótipo de painel de gestão que guarda dados no `localStorage` (`noindex`).

`/management` e `/mabi` ficam fora do `sitemap.xml`. Toda rota indexável declara o próprio `alternates.canonical`; sem isso ela herda o `"/"` do layout raiz e se apresenta como cópia da home.

## Estrutura

O app tem **vários layouts raiz**, um por "site", então não existe `app/layout.tsx`:

```
app/
  _shared/SiteDocument.tsx  # <html>, fontes e JSON-LD Person das duas homes
  (site)/               # portfolio — layout raiz em inglês
    layout.tsx
    page.tsx            # rota "/"
    portfolio.css
    opengraph-image.png
    labs/               # rota "/labs" — galeria (page, LabPreview, labs.css, opengraph-image)
  (site-pt)/pt/         # rota "/pt" — layout raiz em pt-BR (só para o <html lang>), page usa o portfolio.css de (site)
  (mabi)/mabi/          # rota "/mabi" — layout raiz próprio em pt-BR, sem o JSON-LD do portfolio
    layout.tsx
    page.tsx
    mabi.css
  management/           # rota "/management" — protótipo com layout raiz próprio (noindex)
  global-not-found.tsx  # 404 de URLs desconhecidas (experimental.globalNotFound)
  globals.css           # Tailwind, importado por cada layout raiz
  sitemap.ts  robots.ts  favicon.ico
lib/
  labs.ts               # lista das demos e textos da galeria (pt/en)
public/
  llms.txt              # resumo do site para assistentes de IA
  labs/<slug>/          # demos estáticas (HTML + CSS à mão, noindex)
  labs/posters/         # posters das prévias, gerados por scripts/make-posters.mjs
  mabi/                 # imagens da landing page do Mabi
scripts/
  make-posters.mjs      # fotografa cada demo emoldurada e gera os .webp
  make-og.mjs           # gera a imagem de Open Graph
```

Navegar entre layouts raiz diferentes (por exemplo, de `/labs` para `/mabi`) faz um carregamento completo de página. É esperado: são sites distintos.

## Desenvolvimento

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

> Em dev, as prévias do `/labs` rodam com `allow-same-origin` no sandbox do iframe: sem isso o `next dev` bloqueia o CSS/JS das demos que são rotas do app (como `/mabi`). Em produção o sandbox é só `allow-scripts`.

## Build

```bash
npm run build
npm run start
```
