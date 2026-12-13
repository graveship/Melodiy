import preview from '@melodiy/storybook-preview/preview';
import { expect } from 'storybook/test';
import { Logo } from './Logo';

const meta = preview.meta({
  title: 'Brand/Logo',
  component: Logo,
  tags: ['autodocs']
});

export const Large = meta.story({
  args: { size: 'large' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('melodiy')).toBeVisible();
  }
});

export const Medium = meta.story({ args: { size: 'medium' } });

export const Small = meta.story({ args: { size: 'small' } });

export const Sizes = meta.story({
  render: () => (
    <div className="flex flex-col gap-4">
      <Logo size="large" />
      <Logo size="medium" />
      <Logo size="small" />
    </div>
  )
});

/** `render` swaps the `<span>` for another element, here a link home. */
export const AsLink = meta.story({
  name: 'As Link',
  // biome-ignore lint/a11y/useAnchorContent: Logo renders the wordmark inside the anchor.
  args: { size: 'medium', render: <a href="/" /> },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'melodiy' });
    await expect(link).toHaveAttribute('href', '/');
  }
});
