# Registro Completo & Base de Conhecimento — V4 (`https://lguedes.com.br/`)

**Data:** 16–17/12/2026  
**Backup da V3 no GitHub:** Tag `v3-backup` e Branch `backup/v3` (commit `5223172`)  
**Release V4 em produção:** Branch `main` e Tag `v4.0`

---

## 1. Design System V4 (Regras Permanentes)

- **Modo visual:** 100% Light Mode padrão (`<meta name="color-scheme" content="light" />`). Não ativar `@media (prefers-color-scheme: dark)` na Hero para evitar conflito com o restante do site claro em celulares com OS em tema escuro.
- **Geometria unificada quase retangular:**
  - `--radius-sm: 8px` — tags, badges, chips, inputs.
  - `--radius: 10px` — botões, abas, controles, seletores.
  - `--radius-lg: 14px` — cards (padrão de Soluções/Consultoria).
  - `--radius-pill: 10px` — unificado para eliminar inconsistências de *pills* `999px`.
- **Marcadores editoriais:** quadrado minimalista sólido (`7×7px`, `border-radius: 1px`, `#4F46E5` ou `#0D9488`) nos destaques da Hero, seletores de Clientes, cards de Práticas Adjacentes e etapas de `"Como atuamos"` — sem bolinhas ou pills.
- **Tipografia & Anti-Viúvas:**
  - Fontes locais em `v2/site/public/fonts/`: `GeistSans-Variable.woff2`, `GeistSerif-Variable.woff2` (oficial Vercel), `GeistMono-Variable.woff2` e `GeistPixel.woff2`.
  - Regra global anti-viúvas em `global.css`:
    - `h1, h2, h3, h4, .h2, .h3, .eyebrow { text-wrap: balance; }`
    - `p, li, blockquote { text-wrap: pretty; }`
- **CTAs sempre em 1 única linha (PT / EN / ES):**
  - `.btn` usa `white-space: nowrap` e tamanho/padding responsivos (`clamp(...)`).
  - Limite máximo de ~22 caracteres em todos os idiomas:
    - **PT:** `"Fale sobre um desafio"`
    - **EN:** `"Discuss a challenge"`
    - **ES:** `"Hable de un desafío"`
  - Pares de botões mantêm mesma largura e altura, lado a lado no desktop (`.btn` preenchido + `.btn-outline` vazado).
- **Regra primordial sem numeração:** nunca numerar cards, itens, listas ou seções (única exceção: códigos `1.1` a `2.7` dos produtos oficiais de consultoria).

---

## 2. Entregas & Arquitetura por Seção (V4)

### Hero (`Hero.astro` + `hero-ascii.ts`)
- **Assinatura tipográfica animada (`Luís Guedes`)**:
  - `Luís` em **Geist Serif** fina (`wght 300`, `var(--ink)`).
  - `Guedes` em **Geist Sans** na cor índigo (`#4F46E5`) com animação sutil em looping (`@keyframes guedesWeightWave`) alternando o peso variável (`wght 320` ↔ `780`) letra a letra, mais resposta interativa no hover.
- **Tags flutuantes ao redor do retrato (somente desktop/notebook `>= 1024px`)**:
  - Sem borda, com marcador quadrado `7×7px` e flutuação vertical sutil.
  - Esquerda do professor: `■ ESTRATÉGIA` e `■ IA`.
  - Direita do professor: `■ TRANSFORMAÇÃO ORGANIZACIONAL` (2 linhas) e `■ EXECUÇÃO`.
- **Mobile**: badge superior quebrada intencionalmente em 2 linhas centralizadas (`PÓS-DOUTOR EM IA PELA FEA/USP` / `ESTRATÉGIA & TRANSFORMAÇÃO`), sem palavra viúva.

### Clientes (`Clientes.astro`)
- Título em 2 linhas: `+100 organizações` / `atendidas nos últimos 5 anos`.
- **2 seletores compactos** (`■ PROJETOS` | `■ EVENTOS`) abaixo da linha de países controlando **1 único carrossel em uma linha**, com transição suave em **GSAP**.
- **Logos em `.webp` recortados e padronizados** (evitando problemas de SVG branco/BOM/viewBox):
  - `public/img/logos/projetos/*.webp` (18 logos rasterizados a 288 DPI em cinza grafite `#374151`, recortados com `trim()`, `max 260×88px`).
  - `public/img/logos/eventos/evento-01.webp` a `evento-22.webp` (22 logos recortados em `.webp`).

### Consultoria Estratégica (`Consultoria.astro` + `cases-motion.ts`)
- Removida a seção duplicada *"Núcleo da Oferta"*.
- Seção consolidada no topo com eyebrow `SOLUÇÕES` e `h2` **`Consultoria Estratégica`**.
- **Card 1 ("Estratégia & Execução")**: nova animação canvas minimalista de **roadmap crescente** com marcos conectados em linha ascendente, pulso luminoso de execução e alvo (target) pulsante no final.
- **Mobile em 1 dobra**: margens/paddings reduzidos, carrossel com `88vw`, linha dupla removida, e os 3 tópicos (**Tipo de problema**, **Desafios e particularidades**, **Projeto executado**) como **acordeões expansivos com botão `+`** no mobile (abertos por padrão no desktop).
- **Metodologia / Radar**: ícone de seta (`ArrowRight`) após `"Formas de começar"`, e etapas de `"Como atuamos"` em 1 linha cada com marcador quadrado `7×7px`.
- **Portfólio**: título quebrado em 2 linhas (*"Explore o portfólio completo / de produtos de consultoria"*) e removido CTA redundante do subheader.

### Trajetória (`Trajetoria.astro`)
- Carrossel de **Experiência** sem legendas em texto duplicadas nos itens com logo, exibindo os 4 logos em alta resolução (`88px` de altura, fundo transparente, nomes `-v2.webp` para cache busting):
  - `public/img/logos/curriculo/fia-v2.webp` (FIA Business School)
  - `public/img/logos/curriculo/einstein-v2.webp` (Hospital Israelita Albert Einstein)
  - `public/img/logos/curriculo/google-v2.webp` (Google — gerado do vetor `Google_2026_logo.svg`)
  - `public/img/logos/curriculo/prefsp-v2.webp` (Prefeitura de São Paulo)

### Publicações & Livros (`Publicacoes.astro` + `publicacoes.ts` + `sanity.ts`)
- **Capas dos 3 livros em `.webp`** (`420×600px`) em `public/img/livros/`:
  - `prompts-para-contabilidade.webp`
  - `o-futuro-dos-negocios-ia.webp`
  - `criatividade-modelos-mentais.webp`
- Fallback automático em `sanity.ts` garante que as capas locais `.webp` apareçam mesmo quando o documento do Sanity não tiver imagem anexada.
- Removida a tag redundante `"Livro Publicado"` acima dos títulos dos livros.

### Práticas Adjacentes (`Solucoes.astro`)
- **Grid 2×2 simétrico de 4 cards 3D interativos** (tilt 3D com mouse + brilho radial dinâmico + ícone Lucide + marcador quadrado `7×7px`).
- **CTAs curtos e únicos por card** nos 3 idiomas (PT: *Agendar mentoria*, *Contratar palestra*, *Solicitar programa*, *Propor pesquisa*).

### Depoimentos (`Depoimentos.astro`)
- Espaçamento reduzido no mobile (`margin-bottom: 1.4rem`).
- Carrossel migrado para **`scroll-snap-type: x mandatory`** nativo com swipe fluido por toque no iOS/Android + botões `←` `→` sincronizados + drag por mouse no desktop.

### Contato, Footer, Resend + Turnstile (`ContatoFooter.astro` + `functions/api/contact.ts`)
- Subtítulo alterado para **`"Vamos tomar um café."`** (EN: `"Let's grab a coffee."`, ES: `"Tomemos un café."`).
- Foto do professor alinhada ao container de `GUEDES.AI`, com suavização lateral e **dissolução em pixels na base** (`.cf__pixel-dissolve`) + respiro adequado acima do wordmark.
- **Cloudflare Pages Function** (`v2/site/functions/api/contact.ts`): endpoint `POST /api/contact` que valida **Cloudflare Turnstile** e envia e-mails via **Resend API**.
- Variáveis na Cloudflare Pages (`Settings > Environment variables`): `PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CONTACT_TO_EMAIL`.

### Identidade, Favicon & SEO Social (`Base.astro`, `favicon.svg`, `opengraph.jpg`)
- **Favicon (`public/img/favicon.svg?v=4`)**: letra `G` em Geist Pixel branca dentro de quadrado índigo `#4F46E5` com cantos arredondados (`rx="14"`).
- **Open Graph (`public/img/opengraph.jpg?v=4`, `1200×630px`)**: card social baseado na Hero + `title`, `description`, `og:*` e `twitter:*` atualizados em PT e EN.

---

## 3. Aprendizados Técnicos para Updates Futuros

1. **PowerShell `Set-Content -Encoding UTF8` grava BOM (`EF BB BF`)**: nunca usar `Set-Content` do PowerShell 5.1 para editar `.svg` ou `.json` — usar sempre Node.js (`fs.writeFileSync(..., 'utf8')`).
2. **Logos brancos ou com `viewBox` folgado**: preferir converter logos de clientes/parceiros para **`.webp`** com `sharp` (`.trim()` + cor forçada quando monocromático + resize 2x Retina) em vez de depender de SVGs externos inconsistentes.
3. **Cache de imagens na Cloudflare Pages**: ao substituir um logo ou asset estático com o mesmo nome, renomear com sufixo de versão (ex.: `-v2.webp`) ou query string (`?v=4`) para atualização imediata em produção.
4. **Carrosséis mobile**: sempre usar `scroll-snap-type: x mandatory` + `-webkit-overflow-scrolling: touch` em vez de arraste manual via `pointermove` no `window` (que sofre `pointercancel` no iOS/Android).
