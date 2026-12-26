/**
 * O texto de um erro para quem roda o comando, com o motivo do `cause`: o `fetch` sem rede diz só "fetch failed". Num host
 * com vários endereços, como os do Firebase, o `cause` é um `AggregateError` sem mensagem, e o motivo está no `code`.
 */
export function errorMessage(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  if (!(error.cause instanceof Error)) return error.message;
  const reason = error.cause.message || (error.cause as NodeJS.ErrnoException).code;
  return reason ? `${error.message} (${reason})` : error.message;
}
