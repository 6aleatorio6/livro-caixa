---
name: actions-and-feedback
description: >-
  How apps/mobile gives feedback around an async operation: createAsyncAction (loader, success and
  error toasts, a { data, error } result that never throws), AppError with a developer message and
  a pt-BR user message, the toast and loader stores with their show/hide functions, and where an
  action file lives. Use whenever a screen calls a service (save, pay, sign in, delete), when adding
  an error the person must understand, or when touching the toast or the fullscreen loader.
  Triggers: "ação assíncrona", "mostra um aviso", "toast", "loader", "carregando", "mensagem de
  erro", "AppError", "createAsyncAction", "do*".
---

# Actions and feedback in apps/mobile

Read `docs/05-arquitetura/09-padroes/01-app/04-acoes-e-avisos.md` before writing code: it owns the
rules.

The lint already fails an import of `src/core/store` outside `core` and tests.

Test traps: use fake timers, so the toast's auto-hide doesn't outlive the test; read the result
through `useToastStore.getState()`.
