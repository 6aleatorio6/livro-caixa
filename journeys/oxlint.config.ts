import { defineConfig } from 'oxlint';

/*
 * O lint do journeys: as regras de erro certo do Oxlint e os níveis de stack/, que só importam para
 * baixo. As regras de arquitetura do app descrevem as pastas dele e não servem aqui.
 */

// Com `**/`, o padrão vale para o caminho relativo em qualquer profundidade.
const OUTSIDE_STACK = ['deviceChecks', 'pages', 'steps'];

/** O que cada pasta de stack/, de cima para baixo, não importa: as de cima e o que fica fora de stack/. */
const FORBIDDEN_BY_FOLDER = {
  commands: OUTSIDE_STACK,
  runner: ['commands', ...OUTSIDE_STACK],
  scenarios: ['commands', 'runner', ...OUTSIDE_STACK],
  shared: ['commands', 'runner', 'scenarios', ...OUTSIDE_STACK],
};

export default defineConfig({
  plugins: ['typescript'],
  categories: { correctness: 'error' },
  overrides: Object.entries(FORBIDDEN_BY_FOLDER).map(([folder, forbidden]) => ({
    files: [`stack/${folder}/**`],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: forbidden.map((target) => ({
            group: [`**/${target}/**`],
            message: `stack/${folder}/ não importa de ${target}/: em stack/, os imports só descem: ${Object.keys(FORBIDDEN_BY_FOLDER).join(', ')}.`,
          })),
        },
      ],
    },
  })),
});
