import preview from '@melodiy/storybook-preview/preview';
import { expect, fn } from 'storybook/test';
import { SubmitButton, type SubmitButtonProps } from './SubmitButton';
import { useAppForm } from './useAppForm';

/** A form, as `useAppForm` renders it, whose submit takes as long as `onSubmit` does. */
function SubmitForm({
  onSubmit,
  ...props
}: SubmitButtonProps & { onSubmit: () => Promise<void> | void }) {
  const { AppForm, handleSubmit } = useAppForm({ defaultValues: {}, onSubmit });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void handleSubmit();
      }}
    >
      <AppForm>
        <SubmitButton {...props} />
      </AppForm>
    </form>
  );
}

const meta = preview.meta({
  component: SubmitButton,
  tags: ['autodocs'],
  args: { children: 'Sign in', size: 'large' },
  render: (args) => <SubmitForm {...args} onSubmit={fn()} />
});

export const Default = meta.story({
  args: { onClick: fn() },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Sign in' });
    await expect(button).toBeEnabled();
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalled();
  }
});

/** While the form submits, the button is disabled and shows a spinner. */
export const Submitting = meta.story({
  render: (args) => <SubmitForm {...args} onSubmit={() => new Promise(() => {})} />,
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Sign in' });
    await userEvent.click(button);
    await expect(button).toBeDisabled();
  }
});

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Sign in' })).toBeDisabled();
  }
});
