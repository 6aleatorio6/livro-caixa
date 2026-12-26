---
name: forms
description: >-
  How a form works in apps/mobile: react-hook-form + Yup through useAppForm/createFormHook
  (validation on leaving a field), the required mark computed from the schema with the current
  values (isFieldRequired, the earlier app's way: .required(), .test(), .when()), the pt-BR Yup
  messages, and screen fields bound by control + name through createInputSmartWrapper
  (TextFieldSmart) and SmartRequiredMark instead of Controller. Use whenever building or changing a form, a field, a validation rule or a submit in
  apps/mobile. Triggers: "formulário", "campo", "validação", "schema", "Yup", "react-hook-form",
  "campo obrigatório", "mensagem de erro do campo", "submit".
---

# Forms in apps/mobile

Read `docs/05-arquitetura/09-padroes/01-app/03-formularios.md` before writing code: it owns the
rules. The action that gives the submit its feedback is skill `actions-and-feedback`.

The lint already fails `useForm`, `Controller`, `useController` and an `async` `.test()`.

Test traps: `user.clear()` leaves the field, so it triggers validation; `user.type(…, { skipBlur:
true })` doesn't. The `*` is hidden from accessibility (`{ includeHiddenElements: true }` finds it):
assert the required state on the field's `accessibilityHint`.
