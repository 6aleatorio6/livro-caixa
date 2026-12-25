# docs — rules for editing the documentation

## Organization

Each section is a numbered folder, and the numbering sets the order in the portal (Docusaurus strips
it from the labels). The folder gets a `_category_.json` with the label and the position, for
example `{ "label": "1. Visão Geral", "position": 1 }`. A section is created only when it gets its
first page. No empty folders.

Which folder and page each fact goes to, and the shape of each kind of page, is in
[Documentação](05-arquitetura/09-padroes/04-repositorio/05-documentacao.md): read it before writing.

This folder's `README.md` is the portal's home page: a new page goes into it, except an ADR, which
goes only into `05-arquitetura/08-adrs/index.md`, and a standards page, which goes only into
`05-arquitetura/09-padroes/index.md`.

## After saving a doc, check that it compiles

After creating, changing or deleting a `.md` or `.mdx`, run
`node apps/docusaurus/scripts/wait-for-compile.mjs --port <port>` and say in the answer what it
printed: clean, or the error found and already fixed.

**Why:** a doc's error only shows up when webpack compiles the page, in the server's terminal, which
the session doesn't see (the `apps/docusaurus` README, "Erros de compilação").

**How to apply:**

- If a server of this same checkout is already up, use its port: two of them write the same
  `.docusaurus` and log.
- Otherwise start your own from your checkout, in the background, on a free port:
  `pnpm dev:docs --port <port> --no-open`. Never ask the developer for it.
- Stop only the server you started, by its pid, before `pnpm verify` or a `build`, which write the
  same `.docusaurus`.
- The file reports neither broken links nor Mermaid diagrams: what checks each is in the same section
  of that README.
