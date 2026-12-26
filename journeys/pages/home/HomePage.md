# Início (`/`)

Tela: [HomePage.tsx](../../../apps/mobile/src/features/home/pages/HomePage/HomePage.tsx). Doc:
[Início](../../../docs/03-funcionalidades/01-principal/01-inicio.md).

## Chegar

- O `startAs` com `admin` ou `member` já termina aqui.
- Depois de um cenário de seed, os fluxos reabrem o app (`stopApp` e `launchApp`, sem `clearState`,
  que mantém a sessão) e esperam "Pagar Internet" por até 30 s.

## Cenários de dados

- Só o `reset`: nenhuma conta, "Sem contas".
- `seedHome` (o `seedShareReceipt` é o mesmo): no mês atual, Aluguel (Ana), Condomínio (Bruno), Luz
  (Ana) e a avulsa Conserto da geladeira (Bruno) pagos; Internet e Água a pagar. As contas começam no
  mês atual: os anteriores ficam vazios.
- `seedOverdueBills`: o mês atual do `seedHome`. No anterior, Aluguel e Luz pagos, Internet pulada,
  Condomínio atrasado e Água paga depois, neste mês. As contas começam nele.
- `seedTags` e `seedRecurringBills`: as cinco contas sem nenhum pagamento.

## Armadilhas

- No `seedOverdueBills`, o Condomínio atrasado tem o mesmo nome do pago neste mês, e vem antes:
  `tapOn: "Condomínio"` pode cair nele. O botão dele diz o mês anterior ("Pagar Condomínio de <mês>").
- As barras de status e de navegação tiram altura: um item perto do fim (a Água) fica abaixo da
  dobra. Espere o primeiro ("Pagar Internet") ou use `scrollUntilVisible`.
- O app acha o nome de quem pagou pelo `uid`. Os seeds com lançamentos (`seedHome`,
  `seedShareReceipt`, `seedOverdueBills`, `seedMyPayments` e `seedEntryDetails`) gravam o `uid` de
  quem pagou, e o nome aparece sem a pessoa ter entrado. O `reset`, o `seedTags`, o
  `seedRecurringBills` e o `seedAllowedEmails` não gravam `uid`: ali só o tem quem entrou no app.
