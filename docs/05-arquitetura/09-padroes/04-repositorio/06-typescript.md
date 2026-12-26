# TypeScript

Em que linguagem escrever um arquivo novo de código. Vale para o repositório inteiro, com os scripts e
as configurações.

**Todo arquivo novo de código é `.ts` ou `.tsx`.** O *commit* recusa um `.js`, `.mjs`, `.cjs` ou `.jsx` novo.

## O que o Node roda

**O Node 22 roda o `.ts` direto: ele só apaga os tipos, sem compilar.** Por isso, no que ele roda:

- **só sintaxe que se apaga:** sem `enum`, `namespace` nem propriedade declarada no parâmetro do
  construtor;
- **o import relativo leva a extensão `.ts`**, e o que é só tipo entra por `import type`;
- **o arquivo é `.mts`** quando o `package.json` da pasta não tem `"type": "module"`: o portal, as
  configurações do app e os scripts das *skills*.

## As duas exceções

**Dois arquivos ficam em JavaScript, porque quem os roda não lê TypeScript:** o
`apps/mobile/babel.config.js`, que o Babel carrega, e o `journeys/steps/request.js`, que o motor próprio
do Maestro roda.
