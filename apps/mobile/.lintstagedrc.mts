// O que o pre-commit roda nos arquivos do app. A conferência de tipos é do app inteiro, uma vez por commit
// (a função não recebe a lista de arquivos), e só dispara para o que muda tipos, apagados inclusive: o hook
// passa o `--diff-filter=ACMRD`, e assim o commit que só apaga um arquivo também confere quem o importava.
const config: Record<string, (string | string[])[] | (() => string)> = {
  '*.{js,ts,mts,tsx}': [
    // O oxfmt vai antes e sozinho: os outros dois só leem, ao mesmo tempo, o arquivo que ele gravou. O script
    // ignora o que não passa pelo build.
    'oxfmt --no-error-on-unmatched-pattern',
    ['oxlint --quiet --threads=4 --no-error-on-unmatched-pattern', 'node ../../scripts/check-react-compiler.ts'],
  ],
  '{*.{ts,tsx,mts},package.json,tsconfig.json}': () => 'node ../../scripts/typecheck-index.ts',
};

export default config;
