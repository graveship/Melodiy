import preview from '@melodiy/storybook-preview/preview';
import { expect, fn } from 'storybook/test';
import { TextField } from './TextField';

const meta = preview.meta({
  title: 'Inputs/TextField',
  component: TextField,
  tags: ['autodocs'],
  args: { label: 'Username', defaultValue: 'graveship', onValueChange: fn() },
  argTypes: {
    size: { control: 'inline-radio', options: ['large', 'medium'] }
  },
  // The field fills its container; the design shows it at 320px.
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    )
  ]
});

export const Default = meta.story({
  play: async ({ args, canvas }) => {
    const input = canvas.getByLabelText('Username');
    await expect(input).toHaveValue('graveship');
    await expect(args.onValueChange).toHaveBeenCalled();
  }
});

/** Focus swaps the border for the coral focus ring. */
export const Focused = meta.story({
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText('Username');
    await userEvent.click(input);
    await expect(input).toHaveFocus();
  }
});

export const Placeholder = meta.story({
  args: { defaultValue: undefined, placeholder: 'sameolemeek' },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('Username');
    await expect(input).toHaveValue('');
    await expect(input).toHaveAttribute('placeholder', 'graveship');
  }
});

/** The denser size, for forms such as upload details. */
export const Medium = meta.story({
  args: { size: 'medium' }
});

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByLabelText('Username')).toBeDisabled();
    await expect(args.onValueChange).not.toHaveBeenCalled();
  }
});

export const Sizes = meta.story({
  render: (args) => (
    <div className="flex flex-col gap-6">
      <TextField {...args} size="large" />
      <TextField {...args} size="medium" />
    </div>
  ),
  argTypes: { size: { control: false } }
});
