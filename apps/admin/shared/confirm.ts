// A pergunta dos comandos que gravam no Firebase real: só a resposta esperada confirma.
import { createInterface } from 'node:readline/promises';

type ConfirmOptions = { expected?: string; input?: NodeJS.ReadableStream; output?: NodeJS.WritableStream };

/**
 * `true` só com a resposta `expected` (em minúsculas), digitada em qualquer caixa. A entrada que fecha sem resposta
 * (Ctrl+C, Ctrl+D, um pipe que acaba) é um não.
 */
export async function confirm(
  question: string,
  { expected = 's', input = process.stdin, output = process.stdout }: ConfirmOptions = {},
) {
  const terminal = createInterface({ input, output });
  // O `question` de uma entrada que fecha nunca responde, e o Node sairia no meio, com o código 13.
  const closed = new Promise<string>((resolve) => terminal.once('close', () => resolve('')));
  try {
    const answer = await Promise.race([terminal.question(question), closed]);
    return answer.trim().toLowerCase() === expected;
  } finally {
    terminal.close();
  }
}
