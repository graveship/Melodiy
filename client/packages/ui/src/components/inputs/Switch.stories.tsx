import preview from '@melodiy/storybook-preview/preview';
import { expect, fn } from 'storybook/test';
import { Switch } from './Switch';

const meta = preview.meta({
  title: 'Inputs/Switch',
  component: Switch,
  tags: ['autodocs'],
  args: { 'aria-label': 'Autoplay', onCheckedChange: fn() }
});

export const Off = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    const toggle = canvas.getByRole('switch', { name: 'Autoplay' });
    await expect(toggle).not.toBeChecked();
    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalledOnce();
  }
});

export const On = meta.story({
  args: { checked: true },
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole('switch', { name: 'Autoplay' });
    await expect(toggle).toBeChecked();
  }
});

export const Disabled = meta.story({
  args: { disabled: true, checked: false },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('switch', { name: 'Autoplay' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
  }
});
