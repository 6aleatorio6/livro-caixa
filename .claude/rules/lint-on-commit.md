---
paths:
  - "apps/mobile/**"
  - "journeys/**"
---

# The commit formats, lints and type-checks: don't do it by hand

What the git `pre-commit` runs and what refuses a commit: `docs/05-arquitetura/09-padroes/04-repositorio/01-commits.md`.

- **Don't format, lint or type-check by hand while implementing**: no `oxfmt`, `format`, `lint`,
  `oxlint`, `tsc` or `typecheck` between edits. A file written by a script in `Bash` is formatted by
  the commit too.
- **After a commit, a file you edit again may have changed on disk**: when `Edit` says the file was
  modified or an `old_string` no longer matches, read the file again.
- **When the commit is refused, read the output and fix the code**, then `git add` and commit again.
  lint-staged prints each failed task with its command, and the paths are relative to its folder. A
  type error may be in a file you didn't stage: fix it and stage it with the rest. A task that failed
  to run (a broken configuration, a missing binary) is not a finding to fix in the code.
- **Never `git commit --no-verify`.**
