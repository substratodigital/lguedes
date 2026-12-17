# Registro de Ajustes Implementados — V4 (`https://lguedes.com.br/`)

**Data:** 16/12/2026  
**Backup da V3 no GitHub:** Tag `v3-backup` e Branch `backup/v3` (commit `5223172`)

---

## 1. Hero — Tags Flutuantes Editoriais & Dark Mode Nativo

- **Tags flutuantes ao redor do retrato do professor (`Hero.astro`)**:
  - As 4 tags (`Estratégia`, `IA`, `Transformação Organizacional`, `Execução`) foram removidas de baixo do nome `Luís Guedes` e reposicionadas **flutuando ao redor da foto em dots do professor**, exibidas **somente em desktop/notebook (`>= 1024px`)**.
  - Removidas as bordas em estilo *pill* (visual marcado por IA); cada tag agora usa um **quadrado minimalista sólido** (`7x7px`) na frente do texto em `GeistMono`, com leve animação de flutuação vertical.
- **Animação do professor funcional em Dark Mode nativo (`hero-ascii.ts` + `Hero.astro`)**:
  - Adicionado suporte nativo automático para `prefers-color-scheme: dark` e navegadores mobile que aplicam tema escuro automaticamente.
  - O shader WebGL recebeu o uniform `uDark` com paleta luminosa de alto contraste (`#F8FAFC`, `#818CF8`, `#2DD4BF`) e inversão tonal inteligente para que o rosto em point-cloud fique perfeitamente nítido e visível sobre fundos escuros em celulares e desktops.
  - Adicionados estilos `@media (prefers-color-scheme: dark)` na `.hero` (incluindo fallback `hero__fallback`).

---

## 2. Consultoria Estratégica — Consolidação, Roadmap Animado & Mobile em 1 Dobra

- **Remoção da seção duplicada (`Consultoria.astro`)**:
  - Removido o bloco repetido *"CONSULTORIA ESTRATÉGICA — NÚCLEO DA OFERTA"* (*"Por que contratar Luís Guedes para um problema estratégico"* + os 3 cards de territórios).
  - A seção *"Experiência selecionada em consultoria"* subiu para o topo da seção `#consultoria` com o novo título **`Soluções — Consultoria Estratégica`** (eyebrow `SOLUÇÕES`).
- **Nova animação do card "Estratégia & Execução" (`cases-motion.ts`)**:
  - Substituída a nuvem de pontos anterior por um **roadmap crescente minimalista** com marcos conectados em linha ascendente, pulso luminoso de progresso e **alvo (target) pulsante no final**, mantendo a mesma estética ultra minimalista dos demais cards.
- **Otimização Mobile para 1 dobra (`Consultoria.astro`)**:
  - Reduzidas drasticamente as margens e paddings internos no mobile (`case-card__stage` para `122px`, `case-card__body` compacto e largura `88vw` no carrossel).
  - Os 3 tópicos (**Tipo de problema**, **Desafios e particularidades**, **Projeto executado**) agora funcionam como **acordeões expansivos com botão `+`** no mobile (mantendo-se todos abertos por padrão no desktop), fazendo cada card caber confortavelmente em **uma dobra no celular**.

---

## 3. Capas dos 3 Livros em `.webp` Carregadas Localmente

- Convertidas e otimizadas para `.webp` (`420x600px`, ~30–37 KB cada) em `v2/site/public/img/livros/`:
  1. `prompts-para-contabilidade.webp` — **Prompts para Contabilidade** (2025, E-book)
  2. `o-futuro-dos-negocios-ia.webp` — **O Futuro dos Negócios: Inteligência Artificial como Ferramenta de Transformação** (2025, Editora Labrador · Coautoria)
  3. `criatividade-modelos-mentais.webp` — **Criatividade, Modelos Mentais e Inovação** (2018, Editora Senac)
- Integradas diretamente em `v2/site/src/data/publicacoes.ts`, `v2/site/src/lib/sanity.ts` (com fallback automático da capa local `.webp` mesmo quando o registro do Sanity não tiver imagem anexada) e `v2/site/src/components/Publicacoes.astro` (removida a tag redundante "Livro Publicado").

---

## 4. Refinamentos Finais & Atualização do Design System

- **Padronização global de bordas (quase retangular)**: todos os botões, tags, badges, abas e controles unificados para `8px–10px` (`--radius-sm: 8px`, `--radius: 10px`, `--radius-lg: 14px`), eliminando inconsistências de *pills* `999px`.
- **CTAs sempre em 1 única linha (PT / EN / ES)**: `white-space: nowrap` + limite de ~22 caracteres nos 3 idiomas (`"Fale sobre um desafio"`, `"Discuss a challenge"`, `"Hable de un desafío"`).
- **Hero desktop & mobile**: tags flutuantes aproximadas da silhueta (`Estratégia` e `IA` à esquerda; `Transformação Organizacional` em 2 linhas e `Execução` mais visível à direita); badge mobile centralizada em 2 linhas sem palavra viúva.
- **Consultoria & Metodologia**: título limpo `Consultoria Estratégica` sob o marcador `SOLUÇÕES`; removida a linha dupla antes de "Tipo de problema"; seta após `"Formas de começar"`; etapas de `"Como atuamos"` em 1 linha cada com marcador quadrado (`7×7px`).
- **Depoimentos mobile**: espaçamento reduzido entre título e carrossel e migração para `scroll-snap-type: x mandatory` nativo com swipe fluido por toque.
- **Regras salvas no Design System**: registradas em `.agents/rules/regras-projeto.md` e `v2/AGENTS.md`.
