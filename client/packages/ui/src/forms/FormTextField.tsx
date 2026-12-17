import { useSelector } from '@tanstack/react-form';
import { TextField, type TextFieldProps } from '#/components/inputs/TextField.tsx';
import { useFieldContext } from './formContext';

type FormTextFieldProps = Omit<
  TextFieldProps,
  'name' | 'value' | 'defaultValue' | 'onValueChange' | 'onBlur'
>;

function errorMessage(error: unknown) {
  if (typeof error === 'string') return error;
  if (error && typeof error === 'object' && 'message' in error) return String(error.message);
  return undefined;
}

/**
 * `TextField` bound to the TanStack Form field around it. Render it inside `AppField`, as the
 * `TextField` of `useAppForm`: `<AppField name="username">{({ TextField }) => <TextField label="Username" />}</AppField>`.
 * The field's value must be a string.
 *
 * Its own validation error shows once the field has been blurred or the form submitted.
 * `invalid` and `error` mark it from outside, e.g. a form-level error; its own error wins.
 */
function FormTextField({ invalid, error, disabled, ...props }: FormTextFieldProps) {
  const field = useFieldContext<string>();
  const submissionAttempts = useSelector(field.form.store, (state) => state.submissionAttempts);
  const isSubmitting = useSelector(field.form.store, (state) => state.isSubmitting);

  const { errors, isBlurred, isValid } = field.state.meta;
  const showOwnError = !isValid && (isBlurred || submissionAttempts > 0);
  const ownError = showOwnError ? errorMessage(errors[0]) : undefined;

  return (
    <TextField
      {...props}
      name={field.name}
      value={field.state.value}
      onValueChange={(value) => field.handleChange(value)}
      onBlur={() => {
        field.handleBlur();
        field.validate('change');
      }}
      invalid={showOwnError || invalid}
      error={ownError ?? error}
      disabled={disabled || isSubmitting}
    />
  );
}

export { FormTextField, type FormTextFieldProps };
