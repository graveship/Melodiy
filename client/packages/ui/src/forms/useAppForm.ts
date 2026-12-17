import { createFormHook } from '@tanstack/react-form';
import { FormTextField } from './FormTextField';
import { fieldContext, formContext } from './formContext';
import { SubmitButton } from './SubmitButton';

const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { TextField: FormTextField },
  formComponents: { SubmitButton }
});

export { useAppForm };
