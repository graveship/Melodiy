import preview from '@melodiy/storybook-preview/preview';
import { expect } from 'storybook/test';
import { FormTextField, type FormTextFieldProps } from './FormTextField';
import { useAppForm } from './useAppForm';

const TOO_SHORT = 'Usernames need at least 3 characters.';

/** A one-field form, as `useAppForm` renders it, with a field-level length check. */
function UsernameForm({ initial = '', ...props }: FormTextFieldProps & { initial?: string }) {
  const { AppField, AppForm, handleSubmit } = useAppForm({ defaultValues: { username: initial } });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void handleSubmit();
      }}
    >
      <AppForm>
        <AppField
          name="username"
          validators={{ onChange: ({ value }) => (value.length < 3 ? TOO_SHORT : undefined) }}
        >
          {({ TextField }) => <TextField {...props} />}
        </AppField>
      </AppForm>
    </form>
  );
}

const meta = preview.meta({
  component: FormTextField,
  tags: ['autodocs'],
  args: { label: 'Username' },
  render: (args) => <UsernameForm {...args} initial="graveship" />,
  // The field fills its container; the design shows it at 320px.
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    )
  ]
});

/** Typing updates the form's value. */
export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText('Username');
    await expect(input).toHaveValue('graveship');
    await userEvent.type(input, '99');
    await expect(input).toHaveValue('graveship99');
    await expect(input).not.toHaveAttribute('aria-invalid', 'true');
  }
});

/** An invalid value shows no error while the field still has focus. */
export const InvalidWhileTyping = meta.story({
  render: (args) => <UsernameForm {...args} />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText('Username');
    await userEvent.type(input, 'ab');
    await expect(input).not.toHaveAttribute('aria-invalid', 'true');
    await expect(canvas.queryByText(TOO_SHORT)).not.toBeInTheDocument();
  }
});

/** Its own validation error shows once the field has been blurred. */
export const ErrorAfterBlur = meta.story({
  render: (args) => <UsernameForm {...args} />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText('Username');
    await userEvent.type(input, 'ab');
    await userEvent.tab();
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription(TOO_SHORT);
  }
});

/** An error from outside the field, such as a failed sign-in. */
export const ExternalError = meta.story({
  args: { error: 'Incorrect username or password.' },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('Username');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription('Incorrect username or password.');
  }
});

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Username')).toBeDisabled();
  }
});
