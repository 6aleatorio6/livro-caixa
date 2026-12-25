// O que o pre-commit roda nos arquivos do commit que são do journeys, de dentro de journeys/: o Oxlint
// neles (oxlint.config.ts) e, uma vez por commit, os tipos da pasta inteira (a função não recebe a lista de
// arquivos; o tsconfig tem noEmit). Diferente do app, o `tsc` lê a árvore, e não o índice. A lista do que
// muda tipos está também no ramo do .githooks/pre-commit para o commit que só apaga arquivos.
export default {
  '*.{js,mjs,ts,mts}': 'oxlint --quiet --threads=4 --no-error-on-unmatched-pattern',
  '{*.{ts,mts},package.json,tsconfig.json}': () => 'tsc',
};
