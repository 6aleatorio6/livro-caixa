---
name: project-structure
description: >-
  Where each file of apps/mobile lives and how it is named, following the earlier app's structure: the
  four layers of src/ (app, features, shared, core) and what each may import, the folder of a
  feature and of a page, the file names (PascalCase for components, pages and types, camelCase for
  hooks, functions and services), and what apps/mobile/oxlint.config.mts already enforces. Use
  before creating a file, folder, screen, feature, hook, store, service, type or component in
  apps/mobile, when moving one, and when the lint reports boundaries/dependencies, check-file or
  one-export-per-file. Triggers: "cria a tela", "nova feature", "onde coloco", "nova pasta", "novo
  hook", "novo serviço", "boundaries/dependencies", "não pode importar".
---

# Project structure of apps/mobile

Read `docs/05-arquitetura/09-padroes/01-app/01-estrutura.md` before creating or moving a file: it
owns the folders and the names. Guards in the root `_layout`: skill `protected-navigation`.

The lint (`apps/mobile/oxlint.config.mts`, `scripts/lint/`) already fails wrong-layer imports, cycles, names
and places of files, and a route that does more than re-export.
