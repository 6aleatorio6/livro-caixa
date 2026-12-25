---
paths:
  - "apps/mobile/**"
---

# One exported declaration per file

In `apps/mobile` each file exports a single declaration. Read
`docs/05-arquitetura/09-padroes/04-repositorio/03-uma-declaracao-por-arquivo.md` for what counts.

The lint doesn't see a local component: it gets its own file and folder, even with a single caller.
