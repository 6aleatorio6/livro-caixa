/**
 * check-react-compiler.ts [arquivos]: o React Compiler compila toda função do app que ele pode compilar?
 *
 * Quando não consegue, o compilador pula a função sem avisar, e nada nela fica memorizado. Cada função pulada vira
 * uma linha `arquivo:linha — motivo`. Passa pelo babel-preset-expo instalado, e assim segue o compilador e as
 * opções do build. Roda de dentro do app: o lint-staged passa os arquivos do commit; sem argumentos, confere o
 * `src/` inteiro.
 */
import { globSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, relative, resolve } from 'node:path';

interface ICompilerEvent {
  kind: string;
  fnLoc?: { start: { line: number } } | null;
  detail?: { reason: string };
  data?: string;
}

const fromApp = createRequire(join(process.cwd(), 'package.json'));
// O @babel/core não é dependência do app: vem pelo preset, o mesmo que o build usa.
const fromPreset = createRequire(fromApp.resolve('babel-preset-expo/package.json'));
const { transformSync } = fromPreset('@babel/core');

// Um evento por problema: o mesmo motivo pode repetir numa função, e uma função pode ter mais de um.
const skipLines = new Set<string>();
const skippedFunctions = new Set<string>();
const uncheckedFiles: string[] = [];

const logger = {
  logEvent(filename: string, event: ICompilerEvent) {
    if (!['CompileError', 'PipelineError', 'CompileSkip'].includes(event.kind)) return;
    const location = `${relative(process.cwd(), filename)}:${event.fnLoc?.start.line ?? 1}`;
    // O `data` de um PipelineError é a pilha inteira: basta a primeira linha.
    // O `reason` do CompileSkip imprime a diretiva como `[object Object]`.
    const reason =
      event.kind === 'CompileSkip'
        ? "a diretiva 'use no memo' tira a função do compilador"
        : (event.detail?.reason ?? event.data?.split('\n')[0]);
    skippedFunctions.add(location);
    skipLines.add(`${location} — ${reason}`);
  },
};

/** Os testes, o apoio deles e as declarações não passam pelo build. */
const isInBuild = (file: string) =>
  /^src\/.*\.tsx?$/.test(file) && !/\.test\.tsx?$|\.d\.ts$|^src\/shared\/testing\//.test(file);

const requested = process.argv.slice(2).map((file) => relative(process.cwd(), resolve(file)));
const files = (requested.length > 0 ? requested : globSync('src/**/*.{ts,tsx}')).filter(isInBuild).sort();

for (const file of files) {
  try {
    transformSync(readFileSync(file, 'utf8'), {
      filename: resolve(file),
      babelrc: false,
      configFile: false,
      code: false,
      presets: [[fromApp.resolve('babel-preset-expo'), { 'react-compiler': { logger } }]],
      // O que o Metro informa no build: sem o `supportsReactCompiler`, o preset não liga o compilador.
      caller: { name: 'metro', bundler: 'metro', platform: 'android', isDev: false, supportsReactCompiler: true },
    });
  } catch (error) {
    uncheckedFiles.push(`${file} — ${error instanceof Error ? error.message : String(error)}`);
  }
}

for (const line of [...uncheckedFiles, ...skipLines]) console.error(line);
if (uncheckedFiles.length > 0) console.error(`\n${uncheckedFiles.length} arquivo(s) não puderam ser conferidos.`);
if (skippedFunctions.size > 0) {
  console.error(`\nO React Compiler pulou ${skippedFunctions.size} função(ões): nada nelas é memorizado.`);
}
if (uncheckedFiles.length > 0 || skippedFunctions.size > 0) process.exitCode = 1;
