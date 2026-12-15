import { createFormHookContexts } from '@tanstack/react-form';

/**
 * The contexts `useAppForm` provides: `AppField` sets the field, `AppForm` the form.
 * Field components read them with `useFieldContext`, form components with `useFormContext`.
 */
const { fieldContext, formContext, useFieldContext, useFormContext } = createFormHookContexts();

export { fieldContext, formContext, useFieldContext, useFormContext };
