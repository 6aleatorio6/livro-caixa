import { rmSync, writeFileSync } from 'node:fs';

export interface CompileError {
  message: string;
  moduleName?: string;
  loc?: string;
}

export interface CompilationStats {
  hasErrors: () => boolean;
  toJson: (preset: 'errors-warnings') => { errors?: CompileError[] };
}

export interface CompilerHooks {
  hooks: {
    compile: { tap(pluginName: string, onCompile: () => void): void };
    done: { tap(options: { name: string; stage: number }, onDone: (stats: CompilationStats) => void): void };
  };
}

/** O arquivo, na pasta do site, que o script de espera também lê. */
export const COMPILE_ERRORS_LOG = 'compile-errors.log';

const PLUGIN_NAME = 'compile-errors';
// No `build`, o ForceTerminatePlugin do Docusaurus encerra o processo no próprio tap do `done`
// quando o client falha; o `stage` negativo faz o tapable chamar este antes dele.
const DONE_TAP = { name: PLUGIN_NAME, stage: -1 };

export function formatCompiling(compilerName: string, at = new Date()) {
  return `[${compilerName}] compilando — ${at.toISOString()}\n`;
}

/** Algum compilador ainda está na seção que o `formatCompiling` escreve? */
export function isCompiling(logText: string) {
  return /^\[\w+\] compilando — /m.test(logText);
}

export function formatCompileErrors(compilerName: string, errors: CompileError[], at = new Date()) {
  const count = errors.length === 1 ? '1 erro' : `${errors.length} erros`;
  const header = `[${compilerName}] ${count} — ${at.toISOString()}`;
  const entries = errors.map(({ moduleName, loc, message }) => {
    const location = [moduleName, loc].filter(Boolean).join(' ');
    return location ? `${location}\n${message}` : message;
  });
  return `${[header, ...entries].join('\n\n')}\n`;
}

export function createErrorLogFile(filePath: string) {
  const sectionByCompiler = new Map<string, string>();

  function rewrite() {
    if (sectionByCompiler.size === 0) {
      rmSync(filePath, { force: true });
      return;
    }
    writeFileSync(filePath, [...sectionByCompiler.values()].join('\n'));
  }

  return {
    webpackPlugin(compilerName: string) {
      return {
        apply(compiler: CompilerHooks) {
          compiler.hooks.compile.tap(PLUGIN_NAME, () => {
            sectionByCompiler.set(compilerName, formatCompiling(compilerName));
            rewrite();
          });
          compiler.hooks.done.tap(DONE_TAP, (stats) => {
            if (stats.hasErrors()) {
              const errors = stats.toJson('errors-warnings').errors ?? [];
              sectionByCompiler.set(compilerName, formatCompileErrors(compilerName, errors));
            } else {
              sectionByCompiler.delete(compilerName);
            }
            rewrite();
          });
        },
      };
    },
  };
}
