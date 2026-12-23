import { ArrowForward, Pause, PlayArrow, Upload } from '@material-symbols-svg/react/rounded';
import preview from '@melodiy/storybook-preview/preview';
import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import { Button } from './Button';

const variants = ['primary', 'outline', 'ghost', 'inverse', 'tonal', 'danger'] as const;
const sizes = ['large', 'medium', 'small'] as const;

// Icons are elements, so the Controls panel picks from a few examples by name.
const iconControl = {
  control: 'select',
  options: ['None', 'Upload', 'ArrowForward', 'PlayArrow', 'Pause'],
  mapping: {
    None: undefined,
    Upload: <Upload />,
    ArrowForward: <ArrowForward />,
    PlayArrow: <PlayArrow />,
    Pause: <Pause />
  }
} as const;

const meta = preview.meta({
  title: 'Inputs/Button',
  component: Button,
  tags: ['autodocs'],
  args: { children: 'Play', onClick: fn() },
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'inline-radio', options: sizes },
    leadingIcon: iconControl,
    trailingIcon: iconControl
  }
});

export const Primary = meta.story({
  args: { variant: 'primary' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Play' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  }
});

export const Outline = meta.story({
  args: { variant: 'outline', children: 'Follow' }
});

export const Ghost = meta.story({
  args: { variant: 'ghost', children: 'Cancel' }
});

export const Inverse = meta.story({
  args: { variant: 'inverse', children: 'Sign in' }
});

export const Tonal = meta.story({
  args: { variant: 'tonal', children: 'Shuffle' }
});

export const Danger = meta.story({
  args: { variant: 'danger', children: 'Delete playlist' }
});

export const LeadingIcon = meta.story({
  args: { leadingIcon: <Upload />, children: 'Upload' },
  play: async ({ canvas }) => {
    // The icon is decorative, so the accessible name is the label alone.
    await expect(canvas.getByRole('button', { name: 'Upload' })).toBeInTheDocument();
  }
});

export const TrailingIcon = meta.story({
  args: { variant: 'outline', trailingIcon: <ArrowForward />, children: 'Next' }
});

/** Swapping the icon with state, e.g. a play/pause toggle. */
export const ToggleIcon = meta.story({
  render: function Render(args) {
    const [isPlaying, setIsPlaying] = useState(false);
    return (
      <Button
        {...args}
        leadingIcon={isPlaying ? <Pause /> : <PlayArrow />}
        onClick={(event) => {
          args.onClick?.(event);
          setIsPlaying((playing) => !playing);
        }}
      >
        {isPlaying ? 'Pause' : 'Play'}
      </Button>
    );
  },
  args: { variant: 'tonal' },
  argTypes: { leadingIcon: { control: false }, children: { control: false } },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Play' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
    await expect(canvas.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
  }
});

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Play' })).toBeDisabled();
  }
});

/** A spinner replaces the leading icon; clicks are blocked, but the button keeps focus. */
export const Loading = meta.story({
  args: { loading: true, size: 'large', leadingIcon: <Upload />, children: 'Button' },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Button' });
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    // Still reachable with the keyboard, but pressing it does nothing.
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(args.onClick).not.toHaveBeenCalled();
  }
});

export const LoadingVariants = meta.story({
  render: (args) => (
    <div className="flex items-center gap-3">
      {variants.map((variant) => (
        <Button {...args} key={variant} variant={variant} />
      ))}
    </div>
  ),
  args: { loading: true, size: 'large', children: 'Button' },
  argTypes: { variant: { control: false } }
});

export const Sizes = meta.story({
  render: (args) => (
    <div className="flex items-center gap-3">
      <Button {...args} size="small">
        Small
      </Button>
      <Button {...args} size="medium">
        Medium
      </Button>
      <Button {...args} size="large">
        Large
      </Button>
    </div>
  ),
  args: { variant: 'primary' },
  argTypes: {
    size: { control: false },
    children: { control: false }
  }
});

export const AllVariants = meta.story({
  render: (args) => (
    <div className="grid grid-cols-3 items-center justify-items-start gap-4">
      {variants.flatMap((variant) =>
        sizes.map((size) => (
          <Button {...args} key={`${variant}-${size}`} variant={variant} size={size} />
        ))
      )}
    </div>
  ),
  args: { children: 'Button' },
  argTypes: {
    variant: { control: false },
    size: { control: false }
  }
});
