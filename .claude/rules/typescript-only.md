# New code is TypeScript

Every new file of code is `.ts` or `.tsx`, scripts and tooling included, and the commit refuses a new
`.js`, `.mjs`, `.cjs` or `.jsx` file. In a folder whose `package.json` has no `"type": "module"` (the
portal, the app's configs, a skill's scripts), what Node runs is `.mts`.

Node runs a `.ts` directly, by stripping the types (Node 22, the `engines` of the root
`package.json`), so in what Node runs:

- **erasable syntax only**: no `enum`, `namespace` or constructor parameter properties;
- **`.ts` in relative import specifiers**, and `import type` for what is only a type.

Two files are JavaScript for good: `apps/mobile/babel.config.js`, which Babel loads, and the Maestro
`request.js` in `journeys/`, which Maestro's own JavaScript engine runs.
