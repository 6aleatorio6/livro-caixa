# Registrar pagamento (`/recurring-bills/[id]/pay?month=AAAA-MM`)

Tela: [PayRecurringBillPage.tsx](../../../apps/mobile/src/features/home/pages/PayRecurringBillPage/PayRecurringBillPage.tsx).
Doc:
[Pagamento de conta recorrente](../../../docs/03-funcionalidades/01-principal/03-pagamento-de-conta-recorrente.md).

## Chegar

- Pelo Início, "Pagar <conta>".
- Direto, com a sessão aberta:
  `openLink: "livrocaixa:///recurring-bills/internet/pay?month=<AAAA-MM>"`. Os ids dos seeds são
  `rent`, `condo`, `electricity`, `internet` e `water`. Serve para abrir um mês já pago, que o
  Início não oferece.

## Cenários de dados

- `seedHome`: `internet` e `water` a pagar no mês atual; as outras três já pagas.
- `seedOverdueBills`, no mês anterior: `condo` atrasada (com o Pular) e `internet` pulada (abre sem
  ele).

## Armadilhas

- O título e o botão dizem "Registrar pagamento": toque com `below: "Fica no seu nome.*"`.
- "Valor pago" já vem preenchido: `eraseText: 20` antes do `inputText`. Os dígitos entram em
  centavos (`12500` vira R$ 125,00).
- O arquivo que o seletor escolhe mora só no aparelho: um AVD ou uma imagem nova não o tem, e o
  fluxo falha em "Element not found". O `recibo-pequeno.pdf` é uma cópia de
  `journeys/stack/scenarios/fixtures/pix-agua-outubro.pdf`: `adb push` para `/sdcard/Download/` e
  `adb shell am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Download/recibo-pequeno.pdf`.
- Os textos do seletor de arquivos seguem o idioma do aparelho ("Show roots" é "Mostrar raízes"): o
  passo `journeys/steps/pickFile.yaml` aceita os dois.
