import preview from '@melodiy/storybook-preview/preview';
import { Button } from './Button';

const meta = preview.meta({
  title: 'Inputs/Button',
  component: Button,
  tags: ['autodocs'],
  args: { children: 'Play' },
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'outline', 'ghost', 'inverse', 'tonal', 'danger']
    },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] }
  }
});

export const Primary = meta.story({ args: { variant: 'primary' } });

export const Disabled = meta.story({ args: { disabled: true } });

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
