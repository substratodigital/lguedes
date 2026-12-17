# Regras do projeto Guedes.AI

- **NUNCA numerar nada** (cards, itens, listas, seções, serviços, etc.) sem pedido explícito do usuário.
- Ícones: usar sempre a biblioteca **Lucide** (line/stroke, uma cor, `stroke-width` 1.5–2), igual à versão original. Nunca trocar por emojis, caracteres ou outra biblioteca.
- Não inventar layouts novos para seções existentes: preservar a estrutura da versão original (v1 em `artifacts/guedes-ai`) e só mudar o que for pedido.
- Nunca usar barras de rolagem horizontais visíveis; quando o conteúdo exceder a largura, usar carrossel (GSAP) ou navegação por botões.
- Site 100% em light mode padrão (`<meta name="color-scheme" content="light" />`). Não aplicar `@media (prefers-color-scheme: dark)` na Hero para não destoar do restante do site em dispositivos com tema escuro.
- **Geometria unificada de bordas (quase retangular):** padronizar todo o site em um único estilo de cantos levemente arredondados (`8px` / `--radius-sm` para tags, badges, chips e inputs; `10px` / `--radius` para botões, abas e controles; `14px` / `--radius-lg` para cards). Nunca misturar botões/tags em formato *pill* (`999px`) com cards retangulares.
- **Marcadores editoriais:** usar o quadrado minimalista (`7×7px`, `border-radius: 1px`) em destaques flutuantes e listas de etapas (ex.: Hero e "Como atuamos"), em vez de bolinhas ou pills.
- **CTAs sempre em 1 única linha (PT / EN / ES):** todo botão de CTA deve caber em **uma única linha** no desktop e no mobile (`white-space: nowrap`), respeitando limite máximo de ~22 caracteres em todos os idiomas (PT: `"Fale sobre um desafio"`, EN: `"Discuss a challenge"`, ES: `"Hable de un desafío"`).
- **Regra global anti-viúvas (Desktop e Mobile):** títulos (`h1`–`h4`, `.h2`, `.h3`, `.eyebrow`) devem sempre usar `text-wrap: balance` e parágrafos/listas/citações (`p`, `li`, `blockquote`) devem usar `text-wrap: pretty` para evitar palavras viúvas isoladas na última linha.
