import { ProgressActivity } from '@material-symbols-svg/react/rounded';
import { useSelector } from '@tanstack/react-form';
import { Button, type ButtonProps } from '#/components/inputs/Button.tsx';
import { useFormContext } from './formContext';

type SubmitButtonProps = Omit<ButtonProps, 'type'>;

/**
 * Submit `Button` of the TanStack Form around it. Render it inside `AppForm`, as the
 * `SubmitButton` of `useAppForm`: `<AppForm><SubmitButton>Sign in</SubmitButton></AppForm>`.
 * It is disabled, with a spinner, while the form submits.
 */
function SubmitButton({ disabled, ...props }: SubmitButtonProps) {
  const form = useFormContext();
  const isSubmitting = useSelector(form.store, (state) => state.isSubmitting);

  // TODO: Loading spinner state
  return (
    <Button
      {...props}
      type="submit"
      disabled={disabled || isSubmitting}
      leadingIcon={disabled || isSubmitting ? <ProgressActivity /> : undefined}
    />
  );
}

export { SubmitButton, type SubmitButtonProps };
