---
name: component-guidelines
description: >-
  How to write a UI component of apps/mobile: styling with Unistyles 3 and the theme's Material 3
  roles (colors, typography, spacing, radii), AppText and Screen as the base of every screen, the
  .pen component frame as the specification with all its states, accessibility (role, label,
  state), Lucide icons, and the React 19 / React Compiler rules. Use whenever creating or changing
  a component or screen in apps/mobile, or styling anything there. Triggers: "cria o componente",
  "estiliza", "cor do tema", "tema escuro", "StyleSheet", "Unistyles", "botão", "campo", "ícone".
---

# Component guidelines for apps/mobile

Read `docs/05-arquitetura/09-padroes/01-app/02-componentes-e-tema.md` before writing code: it owns
the rules. Where the file goes: skill `project-structure`. How to test it: skill `testing`.

Read the component frame through the `pencil` MCP (skill `design`), not from memory.

Test trap: the Unistyles Jest mock resolves every style sheet with the **first** registered theme,
the light one: assert light values (`lightTheme.colors.primary`), never dark ones.
