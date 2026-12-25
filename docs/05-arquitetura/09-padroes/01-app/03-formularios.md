# Formulários

Como montar um formulário em `apps/mobile`, com o react-hook-form e o Yup: o *hook*, o campo
obrigatório, as mensagens, os campos da tela e o envio.

## Um hook por formulário

**Cada formulário tem um *hook*, criado por `createFormHook` com o *schema* e os valores iniciais.**

```ts
// apps/mobile/src/features/settings/pages/ChangeNamePage/hooks/useChangeNameForm/useChangeNameForm.ts
const changeNameSchema = object({
  name: string().trim().required().max(60),
});

export const useChangeNameForm = createFormHook(changeNameSchema, { name: '' });
```

- O *schema* fica no arquivo do *hook*, sem ser exportado. O que dois formulários repetem vira uma
  função, como `receiptSchema()`.
- O tipo dos valores sai do *schema* ou de um tipo em `types/`, passado a `createFormHook`.
- O campo é validado quando a pessoa sai dele e, depois disso, a cada mudança: o erro não aparece
  enquanto ela ainda digita.

## O que o schema precisa saber de fora

**O dado de fora entra pelo contexto, o primeiro argumento do *hook*.** O `.test()` o lê em
`this.options.context`: é assim que o nome de uma tag é comparado com os das outras. O segundo
argumento troca os valores iniciais, como na alteração.

```ts
// apps/mobile/src/features/tags/components/TagForm/TagForm.tsx
const { control, handleSubmit, formState } = useTagForm({ tags, tagId }, initialValues);
```

**O `.test()` é síncrono.** A marca de obrigatório valida na hora, e o lint recusa uma função
`async` ali (`NO_ASYNC_SCHEMA_TEST`, em `apps/mobile/oxlint.config.mts`). A falha que só o servidor
conhece aparece no aviso da ação de envio.

## Campo obrigatório

**Um campo é obrigatório quando o *schema* recusa o valor vazio dele, com os valores atuais do
formulário.** Daí saem o `*` e o "Campo obrigatório" do leitor de tela, nunca de uma *prop* escrita
à mão.

| Regra no *schema* | Marca o campo? |
|---|---|
| `.required()`, ou um `.test()` que recusa o vazio | Sim |
| `.when()` | Conforme o outro campo |
| Campo dentro de objeto ou de linha de lista | Pelas mesmas regras |
| Só `.min()` num número | Não: o Yup não confere o número vazio |

No campo de valor, o vazio é `null`, e o `.required()` do Yup recusaria o tipo. Por isso a regra é
um `.test()`:

```ts
// apps/mobile/src/features/recurringBills/hooks/useRecurringBillForm/useRecurringBillForm.ts
amountCents: number()
  .nullable()
  .defined()
  .test('filled', 'Preencha este campo.', (value) => value !== null)
  .min(1, 'Digite um valor maior que zero.'),
```

O rótulo de um grupo, como o "Cor" da tag, usa `SmartRequiredMark`:

```tsx
// apps/mobile/src/features/tags/components/TagForm/TagForm.tsx
<SmartRequiredMark control={control} names={['color']} />
```

## Mensagens

**Toda mensagem é em pt-BR, nunca em inglês nem uma chave de tradução.**
`apps/mobile/src/core/yupLocale.ts` traduz as mais comuns do Yup para todo *schema*. A regra que ele
não traduz, ou que pede um texto mais claro, leva a mensagem no *schema*, como o `.test()` e o
`.min()` acima.

## Campos na tela

**A tela usa a versão *smart* do campo, ligada ao formulário por `control` e `name`.** Valor, erro
e marca de obrigatório vêm daí.

```tsx
// apps/mobile/src/features/settings/pages/ChangeNamePage/components/ChangeNameForm/ChangeNameForm.tsx
<TextFieldSmart
  control={control}
  name="name"
  label="Nome"
  // …
/>
```

- Para um campo novo, o componente segue `IInputMinimalProps` e ganha a versão *smart*, em pasta
  própria, com `createInputSmartWrapper`.
- `AmountPaidFieldSmart` é a exceção: recebe o `form` inteiro, porque o valor lido no comprovante
  preenche o campo.
- O lint recusa `useForm`, `Controller` e `useController` fora do lugar deles (`RESTRICTED_NAMES`,
  no mesmo arquivo de lint). Use `useAppForm` e `createInputSmartWrapper`.

## Envio

**O botão chama o `handleSubmit` e fica ocupado até a promessa terminar.** O aviso de erro ou de
sucesso é da ação (`do*`), não do formulário.

```tsx
// apps/mobile/src/features/settings/pages/ChangeNamePage/components/ChangeNameForm/ChangeNameForm.tsx
const onSubmit = handleSubmit(async (values) => {
  const { error } = await doChangeOwnName({ email, name: values.name });
  if (!error) onSaved();
});
// …
<Button label="Salvar nome" onPress={onSubmit} isLoading={formState.isSubmitting} />
```

## Testes

**Cada regra de validação distinta é testada pelo campo na tela, e o envio válido, pelo que ele
entrega.** Exemplo: `apps/mobile/src/shared/components/inputs/TextFieldSmart/TextFieldSmart.test.tsx`.
Em que camada testar o resto está em [Testes](../03-testes/01-camadas.md).
