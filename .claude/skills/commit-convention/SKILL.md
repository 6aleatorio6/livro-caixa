---
name: commit-convention
description: >-
  How to write commits in this repository — Conventional Commits in pt-BR with the app as scope, a
  short subject and a body that carries only what the diff doesn't show, one change per commit
  carrying everything that moves with it (code in every app it touches, tests, the regenerated
  contract, docs, ADRs, rules), neither too thin nor too bloated (a few hundred hand-written lines;
  a bigger feature is cut into reading and editing). Use whenever writing a commit message, making a
  commit, deciding which files belong in the same commit, or deciding whether a commit should be
  split in two. Triggers: "faz o commit", "commita isso", "vá comitando", "escreve a mensagem de
  commit", "a mensagem está longa", "descrição do commit prolixa", "reescreve as mensagens", "posso
  juntar essas mudanças num commit só", "como agrupar esses arquivos".
---

# Commit convention

Read `docs/05-arquitetura/09-padroes/04-repositorio/01-commits.md` before writing a message or
grouping files: it owns the rules. Nothing checks the message. End it with the `Co-Authored-By` line.

**Don't commit what isn't yours.** Compare `git status` with what this session changed: a file it
never touched, or didn't create, is someone else's work. Leave it out and say so in the report.

**Two unrelated changes in one file:** `git add -p` is interactive and not available. Write the first
commit's version of the file aside, `git hash-object -w --stdin < that-version` and
`git update-index --cacheinfo 100644,<hash>,<path>`, commit, then `git add` the rest.
