# Base de Conhecimento do Projeto — Guedes.AI V2 (lguedes.com.br)

> Leia este arquivo antes de qualquer alteração. Responda sempre em **português do Brasil**.

## 1. Stack e infraestrutura

| Item | Detalhe |
|---|---|
| Site | **Astro 7** — SSG estático (`output: static`), pasta `site/` |
| Hospedagem | **Cloudflare Pages** — deploy automático a cada push na branch `main` |
| CMS | **Sanity** — pasta `cms/` (Studio: https://guedes-ai.sanity.studio, projectId `84rosfy5`, dataset `production`) |
| Repositório | https://github.com/substratodigital/lguedes (remote `origin`, branch `main`). Raiz git = `09_GUEDES_AI/`, o projeto fica em `v2/` |
| Produção | https://www.lguedes.com.br |

### Escopo do Sanity (IMPORTANTE)
- O Sanity é usado para:
  1. **Seção de artigos/publicações** (`site/src/components/Publicacoes.astro` via `getPublicacoesData()`). Tipos: `artigoPeriodico`, `congresso`, `livro`, `capitulo`, `premio`, `midia`, `artigoOpiniao`.
  2. **Página de links da bio do Instagram** (`/links` e redirect `/bio` via `getBioLinksData()`). Tipo: `linkBio`.
- Se o Sanity falhar ou vier vazio, o site usa os fallbacks estáticos em `site/src/data/publicacoes.ts` e `site/src/data/links.ts`. **Não quebrar esses fallbacks.**
- A página `/links` conta com renderização estática SSG + revalidação leve em segundo plano no cliente via Sanity CDN, permitindo atualizações imediatas de links sem necessidade de rebuild.
- Todo o resto do conteúdo (hero, bio, palestras, consultoria, galeria etc.) é **estático no código** (`site/src/i18n/translations.ts`, `site/src/data/*.ts`).
- Ao commitar mudanças no site, **não incluir** `cms/.sanity/` (cache) nem alterar `cms/` sem pedido explícito.

## 2. Comandos (Windows / PowerShell)
- O PowerShell bloqueia `npm.ps1` → usar **`npm.cmd`**.
- Dev: `cd site; npm.cmd run dev` · Build: `cd site; npm.cmd run build`
- Sempre rodar o build antes de push (a Cloudflare usa o mesmo build).
- Não versionar `fotosbrutas/` e `referencias/` (material bruto / vídeos de referência).

## 3. Design system
- **100% light mode padrão** (`<meta name="color-scheme" content="light" />`), editorial tech premium. Vanilla CSS com tokens (sem Tailwind).
- Fontes locais (`site/public/fonts/`): `Geist` (`GeistSans-Variable.woff2`), `GeistSerif` (`GeistSerif-Variable.woff2`), `GeistMono` (`GeistMono-Variable.woff2`), `GeistPixel` (`GeistPixel.woff2`). Cores: índigo `#4F46E5` (primária), teal `#0D9488`.
- **Geometria unificada de bordas (quase retangular — padrão V4):** todo o site usa cantos levemente arredondados e consistentes: `--radius-sm: 8px` (tags, badges, chips, inputs), `--radius: 10px` (botões, abas, seletores e controles), `--radius-lg: 14px` (cards, padrão de Soluções). `--radius-pill` também aponta para `10px`.
- **Marcadores editoriais:** quadrado minimalista (`7×7px`, `border-radius: 1px`) nos destaques flutuantes da Hero, seletores de Clientes, cards de Práticas Adjacentes e etapas de metodologia ("Como atuamos"), substituindo bolinhas e pills.
- **Regra global anti-viúvas:** `h1, h2, h3, h4, .h2, .h3, .eyebrow { text-wrap: balance; }` e `p, li, blockquote { text-wrap: pretty; }`.
- **REGRA DE BOTÕES / CTAs:**
  - **Sempre em 1 única linha (`white-space: nowrap`)** no desktop e no mobile, em todos os idiomas (**PT / EN / ES**), respeitando limite fixo de ~22 caracteres (ex.: PT `"Fale sobre um desafio"`, EN `"Discuss a challenge"`, ES `"Hable de un desafío"`).
  - Quando houver pares de botões de ação (ex.: Hero, Mini Bio + Lattes), manter sempre a **mesma largura e altura**, no desktop posicionados **lado a lado**, sendo **um preenchido (`.btn`) e o outro vazado (`.btn-outline`)**.
- Animações: GSAP 3 + ScrollTrigger, Canvas/SVG leves, pausadas fora da viewport. Carrosséis mobile devem priorizar `scroll-snap-type: x mandatory` nativo para swipe fluido com o dedo.
- **REGRA PRIMORDIAL: NUNCA numerar nada a não ser que for solicitado explicitamente** (exceção única autorizada: a codificação dos produtos de consultoria `1.1` a `2.7`, que é a listagem oficial do PDF do professor).
- **Logo, Hero e Favicon:** o logo `GUEDES.AI` no header usa `GeistPixel` com o ponto em `#4F46E5`. Na Hero, `Luís` usa `GeistSerif` fina (`wght 300`) e `Guedes` usa `Geist` roxo (`#4F46E5`) com animação variável de peso em looping/hover. O favicon é o `G` em Geist Pixel branco dentro de quadrado `#4F46E5` (`public/img/favicon.svg?v=4`).
- Ícones: `lucide-static` não tem mais ícones de marca → LinkedIn e Instagram são SVGs customizados em `Icon.astro` (`CUSTOM_ICONS`).

## 4. Estrutura da home (`site/src/pages/index.astro` e `en/index.astro`)
Hero → Clientes → Bio → **Consultoria** → Palestras → **GaleriaEventos** → Trajetória → Publicações (Sanity) → Soluções → Depoimentos → Newsletter → ContatoFooter.

- Idiomas: PT (`/`) e EN (`/en/`). `Lang = 'pt' | 'en'` em `site/src/i18n/index.ts`.
- Menu: `translations.ts` → `nav.links`. O `Nav.astro` prefixa links `#…` com a home quando está em páginas internas e preserva a página atual no alternador de idioma PT/EN.

## 5. Consultoria
- Conteúdo PT/EN: `site/src/data/consultoria.ts` (origem: PDF "Portfólio de produtos de consultoria | Luís Guedes").
- Cards da home: `site/src/components/Consultoria.astro` (2 cards com micro-animações interativas e chips em coluna única).
- Página de oferta (template): `site/src/components/ConsultoriaOfferPage.astro` (15 diagramas esquemáticos SVG, método de atuação, rail sticky de produtos e CTA sincronizado com formulário).
- Rotas: `/consultoria/complexidade-organizacional`, `/consultoria/eficiencia-e-inteligencia`, `/en/consulting/organizational-complexity`, `/en/consulting/operational-efficiency-and-ai`.

## 6. Documentação & Histórico
- Evolução V2: [EVOLUCAO_E_HISTORICO_V2.md](file:///g:/00%20-%20CLIENTES/09_GUEDES_AI/v2/docs/EVOLUCAO_E_HISTORICO_V2.md).
- Evolução V3 (backup na branch `backup/v3` e tag `v3-backup`): [AJUSTES_V3.md](file:///g:/00%20-%20CLIENTES/09_GUEDES_AI/v2/docs/AJUSTES_V3.md).
- Evolução V4 (atual em `main` e tag `v4.0`): [AJUSTES_V4.md](file:///g:/00%20-%20CLIENTES/09_GUEDES_AI/v2/docs/AJUSTES_V4.md).

## 7. Notas técnicas
- **Hero Point-Cloud (`site/src/scripts/hero-ascii.ts`)**: shader WebGL. Não usar hash `sin(...)*43758` (estoura `mediump` em GPUs mobile). No mobile o retrato é centralizado com `cx = w * 0.465`.
- **Logos & Assets**: converter logos para `.webp` recortado (`.trim()`) via `sharp` em `site/public/img/logos/` (`projetos/`, `eventos/`, `curriculo/`) e capas de livros em `site/public/img/livros/`. Evitar `Set-Content -Encoding UTF8` do PowerShell em SVGs (grava BOM). Para atualizar imagens sem cache na Cloudflare, usar sufixo de versão (`-v2.webp` / `?v=4`).
- **Formulário de Contato (Resend + Cloudflare Turnstile)**: endpoint em `site/functions/api/contact.ts` (`POST /api/contact`). Requer variáveis `PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL` e `CONTACT_TO_EMAIL` na Cloudflare Pages.
- **Galeria de eventos**: fotos padronizadas em `site/public/img/eventos/evento-XX.webp` (800×540).
- **Footer**: foto `/img/guedes-formal.webp` alinhada ao container com dissolução em pixels na base (`.cf__pixel-dissolve`) e respiro antes do wordmark `GUEDES.AI`.
- **Open Graph**: imagem social `site/public/img/opengraph.jpg` (`1200×630px`, `?v=4`).

