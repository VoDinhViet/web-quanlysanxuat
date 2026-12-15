---
paths:
  - "src/features/*/components/**"
  - "src/features/*/pages/**"
  - "src/features/*/schemas/**"
  - "src/routes/**"
  - "src/hooks/**"
---

# Forms and UI state

- TanStack Form with Zod as the schema source: `noValidate` on `<form>`, manual `preventDefault`/`stopPropagation` in the submit handler, types via `z.infer<typeof schema>`, error styling gated on `field.state.meta.isTouched` (`src/components/shared/composites/AppFormFields.tsx`).
- Every form uses `validationLogic: revalidateLogic()` with the schema on `validators.onDynamic`. `validators.onSubmit` is avoided because it clears a field's error on the next keystroke while the value is still invalid; `revalidateLogic()` validates on submit until the first attempt, then on every change.
- Form schemas mirror the backend DTO's shape, nested optional objects included (`credential: createCredentialSchema.optional()`); a toggle-gated section stores the nested object or `undefined`, not parallel flat fields.
- Multi-section forms use `useAppForm`/`withForm` (`src/hooks/use-app-form.ts`) with the shared fields in `AppFormFields.tsx`. Empty-array defaults in `withForm` `props` are typed `[] as X[]` (a bare `[]` infers `never[]`). A form with styling the kit cannot express (`LoginForm.tsx`: `h-12` inputs, uppercase labels) binds a raw `<form.Field>` with `ui/field` primitives; leave it that way.
- A sibling field's live value comes from `useField({ form, name })` at the point of use, not a prop or a `form.Subscribe` wrapper. `form.Subscribe` is for form-level state (`canSubmit`, `isSubmitting`) or one render needing several fields, and its selector returns an **object** (a tuple unifies element types and forces a cast).
- `Create*` and `Update*` Section and Step trees stay separate per flow, like their schemas. TanStack Form has no `form.trigger()`, so a wizard gates a step with a plain boolean (`canGoToSelectItems` in `CreateOrderForm`).
- Select options come from label maps via `buildOptionsFromLabels`, or from a reference query read where the options are used, with the `{ value, label }` list derived in that call site's `select`. A combobox searches through the backend `q` parameter; the frontend never filters the list.
- Shareable state (filters, pagination, active tab) lives in Zod-validated URL search params via `validateSearch`, not `useState`. Every optional param has a `.catch(...)` default so a malformed URL never crashes the route.
- TanStack Table `columns` are module-scope or `useMemo`.
- A presentational component's loading prop is `isPending`, whatever the caller binds: `query.isPending` for a first-load skeleton or disabled form, `query.isFetching` for dimming a table on filter/page change or a combobox's "Đang tìm...". `useMutation`'s own `isPending` is separate.
- `useSearch`/`useLoaderData` `from` takes the file-based route id (`"/(authed)/manage_/users"`); `useNavigate` `from` takes the resolved path (`"/manage/users"`). Pass literal strings at each call site (`src/features/users/pages/UsersPage.tsx`).
