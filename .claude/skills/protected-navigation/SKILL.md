---
name: protected-navigation
description: >-
  How apps/mobile decides which screens a person reaches: the access status from useAccess
  (loading, signedOut, denied, allowed), the Stack.Protected guards in the root _layout, the splash
  screen held while the session loads, and how to add a screen under the right guard or test the
  guards with renderRouter. Use whenever adding a route, changing who sees a screen, touching the
  sign-in, the no-access screen or the root layout, or when a screen flashes or appears to the
  wrong person. Triggers: "rota protegida", "nova tela", "quem vê essa tela", "tela de login",
  "sem acesso", "Stack.Protected", "guard", "splash", "a tela de login pisca".
---

# Protected navigation in apps/mobile

Read `docs/05-arquitetura/09-padroes/01-app/05-navegacao-protegida.md` before writing code: it owns
the rules.

Test traps: `renderRouter` takes a map of routes, so a new route goes into `ROUTES` of
`apps/mobile/__tests__/app/_layout.test.tsx`; the test mocks `useAuthState` and `useRealtime`, not
`useAccess`.
