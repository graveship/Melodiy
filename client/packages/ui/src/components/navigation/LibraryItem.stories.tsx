import preview from '@melodiy/storybook-preview/preview';
import { expect } from 'storybook/test';
import { LibraryItem } from './LibraryItem';

const meta = preview.meta({
  component: LibraryItem,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="w-60">
        <Story />
      </div>
    )
  ]
});

export const Playlist = meta.story({
  args: { title: 'Cudi', subtitle: 'Playlist · graveship', src: '/collage/artwork-09.webp' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Cudi')).toBeVisible();
    await expect(canvas.getByText('Playlist · graveship')).toBeVisible();
  }
});

export const Album = meta.story({
  args: {
    title: 'Eternal Atake',
    subtitle: 'Album · Lil Uzi Vert',
    src: '/collage/artwork-22.webp'
  }
});

/** Long text is cut off on one line and never squashes the artwork. */
export const LongText = meta.story({
  args: {
    title: 'The Never Story and Everything That Came After It',
    subtitle: 'Album · An Artist With a Really Long Name and Friends',
    src: '/collage/artwork-04.webp'
  },
  play: async ({ args, canvas, canvasElement }) => {
    const title = canvas.getByText(args.title);
    await expect(title.scrollWidth).toBeGreaterThan(title.clientWidth);
    await expect(canvasElement.querySelector('img')?.clientWidth).toBe(40);
  }
});
