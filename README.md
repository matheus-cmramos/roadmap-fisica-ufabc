# Roadmap · Bacharelado em Física UFABC

Guia curricular interativo para o Bacharelado em Física da UFABC (PPC 2023). Visualize o roadmap completo, consulte as opções limitadas e acompanhe seu progresso ao longo do curso.

## Funcionalidades

- **Guia & Conselhos** — visão geral do sistema UFABC, créditos, perfis, IC e dicas práticas por área
- **Roadmap** — grade curricular completa dos dois perfis (Interdisciplinar e Físico-Pesquisador), organizada por quadrimestre, com modal de detalhes para cada disciplina (ementa, objetivo, pré-requisitos e bibliografia)
- **Opções Limitadas** — lista das 95 disciplinas homologadas pelo Ato Decisório nº 42/2023, com busca em tempo real
- **Progresso** — marque disciplinas como cursadas (clique direito ou toque longo); o estado é salvo no `localStorage` e uma barra de progresso exibe o avanço
- **Roteamento por hash** — a URL reflete a aba ativa (`#intro`, `#roadmap`, `#roadmap-pesq`, `#ol`), permitindo compartilhar links diretos

## Estrutura

```
fisica-matheus/
├── index.html   # Estrutura HTML
├── styles.css   # Estilos (variáveis CSS, responsivo, animações)
├── main.js      # Lógica interativa
└── data.js      # Dados das disciplinas (DB + OL_DATA)
```

## Como rodar

Use o **Live Server** do VSCode para hot reload:

```
Clique com botão direito em index.html → "Open with Live Server"
```

Ou abra diretamente no terminal:

```bash
start index.html   # Windows
open index.html    # macOS
```

> Abrir via `file://` pode bloquear o carregamento dos arquivos `.js` em alguns navegadores. Use o Live Server para evitar isso.

## Tecnologias

| Recurso | Uso |
|---|---|
| HTML / CSS / JS puro | Sem frameworks ou bundlers |
| [Lucide Icons](https://lucide.dev) | Ícones SVG via CDN |
| [Space Mono](https://fonts.google.com/specimen/Space+Mono) | Fonte monospace |
| [DM Sans](https://fonts.google.com/specimen/DM+Sans) | Fonte sans-serif |
| `localStorage` | Persistência do progresso |
| CSS custom properties | Design tokens (cores, raios, sombras, tipografia) |

## Dados

- **`DB`** — disciplinas obrigatórias indexadas por código (ementa, objetivo, pré-requisitos, bibliografia, link NEXT)
- **`OL_DATA`** — 95 opções limitadas homologadas (ementa, bibliografia, regime)
- Fonte: [Catálogo de Disciplinas UFABC](https://prograd.ufabc.edu.br/catalogos-de-disciplinas) · [NEXT UFABC](https://ufabcnext.com)

## Atalhos

| Ação | Como |
|---|---|
| Fechar modal | `ESC` ou clicar fora |
| Marcar disciplina como cursada | Clique direito no card |
| Marcar via modal | Botão "✓ Marcar como cursada" |
| Toque longo (mobile) | 500ms sobre o card |

## Licença

MIT
