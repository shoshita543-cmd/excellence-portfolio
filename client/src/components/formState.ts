import type { FormField } from "./AddCardDialog";

export function createFormState(
  fields: FormField[],
  initialValues?: Record<string, any>
): Record<string, any> {
  return Object.fromEntries(
    fields.map((field) => [field.name, initialValues?.[field.name] ?? ""])
  );
}
