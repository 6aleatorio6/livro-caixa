# Nova conta avulsa (`/one-off-bills/new`)

Tela: [NewOneOffBillPage.tsx](../../../apps/mobile/src/features/payments/pages/NewOneOffBillPage/NewOneOffBillPage.tsx).
Doc: [Conta avulsa](../../../docs/03-funcionalidades/01-principal/04-conta-avulsa.md).

## Chegar

- Aba Pagamentos, "Nova conta avulsa". Pelo compartilhamento, "Conta avulsa".

## Cenários de dados

- `seedTags`: as tags para escolher, sem nenhum pagamento.

## Armadilhas

- O calendário é o do Android, e os textos dele seguem o idioma do aparelho: a seta é "Previous month" em
  inglês e "Mês passado" em português. "Mês anterior" é a seta de mês de Pagamentos, não a do calendário.
- Registrada com data do mês anterior, a conta não aparece no mês atual de Pagamentos: toque em "Mês
  anterior".
- Os arquivos do seletor moram só no aparelho, em `/sdcard/Download/`. Para recriar:
  - `recibo-grande.pdf` (recusado): `journeys/stack/scenarios/fixtures/pix-agua-outubro.pdf` completado com
    linhas de comentário `%` até 6 MB;
  - `foto-grande.jpg` (reduzida): `journeys/stack/scenarios/fixtures/recibo-conserto.jpg` com segmentos de
    comentário JPEG (`FF FE`) depois do `FF D8`, até 22 MB.
  Depois do `adb push`, para cada um:
  `adb shell am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Download/<nome>`.
- O campo com o arquivo recusado oferece "Escolher outro", e o seletor reabre na pasta Downloads.
