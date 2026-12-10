import preview from '@melodiy/storybook-preview/preview';
import { expect, fn } from 'storybook/test';
import { Input } from './Input';

const meta = preview.meta({
  title: 'Inputs/Input',
  component: Input,
  tags: ['autodocs'],
  args: { 'aria-label': 'Playlist name', placeholder: 'My playlist', onValueChange: fn() },
  argTypes: {
    size: { control: 'inline-radio', options: ['large', 'medium'] }
  },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    )
  ]
});

export const Empty = meta.story({});

export const Filled = meta.story({
  args: { defaultValue: 'It Was A Good Day' }
});

export const Medium = meta.story({
  args: { size: 'medium', defaultValue: 'It Was A Good Day' }
});

export const Disabled = meta.story({
  args: { disabled: true, defaultValue: 'It Was A Good Day' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Playlist name' })).toBeDisabled();
  }
});
