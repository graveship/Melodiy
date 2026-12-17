import { useSelector } from '@tanstack/react-form';
import { Button, type ButtonProps } from '#/components/inputs/Button.tsx';
import { useFormContext } from './formContext';

type SubmitButtonProps = Omit<ButtonProps, 'type' | 'loading'>;

function SubmitButton(props: SubmitButtonProps) {
  const form = useFormContext();
  const isSubmitting = useSelector(form.store, (state) => state.isSubmitting);

  return <Button {...props} type="submit" loading={isSubmitting} />;
}

export { SubmitButton, type SubmitButtonProps };
