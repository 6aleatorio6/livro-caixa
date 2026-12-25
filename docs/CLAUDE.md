# docs — rules for editing the documentation

## Organization

Each section is a numbered folder, and the numbering sets the order in the portal (Docusaurus strips
it from the labels). The folder gets a `_category_.json` with the label and the position, for
example `{ "label": "1. Visão Geral", "position": 1 }`. A section is created only when it gets its
first page. No empty folders.

| Folder | What it holds |
|---|---|
| `01-visao-geral/` | Context and problem, goals and benefits, audience and profiles |
| `02-negocio/` | Business rules and processes, glossary |
| `03-funcionalidades/` | One page per feature, in `01-principal/` and `02-suporte/` |
| `04-escopo-excluido/` | What is left out, one page per item and an `index.md` with the overview |
| `05-arquitetura/` | `index.md` with the overview; `01-sistema/` (stack and data; `02-dados.md` is the source of the data model), `02-operacao/` (migrations, push setup), `03-debito-tecnico.md`, `08-adrs/` (decisions) and `09-padroes/` (standards: `01-app/`, `02-dados/`, `03-testes/`, `04-repositorio/`) |
| `06-anexos/` | Files received: spreadsheets, PDFs, transcripts |

This folder's `README.md` is the portal's home page and keeps the table of contents up to date:
every new page goes into it.

## Before writing a page

Read [Documentação](05-arquitetura/09-padroes/04-repositorio/05-documentacao.md): where each fact
goes, what fits in an ADR, a standards page and a feature page, the line limits and when to draw.

## After saving a doc, check that it compiles

After creating, changing or deleting a `.md` or `.mdx`, run
`node apps/docusaurus/scripts/wait-for-compile.mjs --port <port>` and say in the answer what it
printed: clean, or the error found and already fixed.

**Why:** a doc's error (malformed MDX, an import of a component that doesn't exist) only shows up
when webpack compiles the page, in the server's terminal. The `compile-errors` plugin writes each
compilation to `apps/docusaurus/compile-errors.log`, and the script waits for the compilation the
save triggered and reads that file (the `apps/docusaurus` README, "Erros de compilação").

**How to apply:**

- If a server of this same checkout is already up, use its port: two of them write the same
  `.docusaurus` and log.
- Otherwise start your own from your checkout, in the background, on a free port:
  `pnpm --filter livro-caixa-docs exec docusaurus start --port <port> --no-open`. Never ask the
  developer for `pnpm dev:docs`.
- Stop only the server you started, by its pid, before `pnpm verify` or a `build`, which write the
  same `.docusaurus`.
- The file reports neither broken links nor Mermaid diagrams: a link, only the `build` reports; a
  diagram, `check-mermaid.mjs` and the PNGs of `render-mermaid.mjs` from the `mermaid-diagrams`
  skill.
