import preview from '@melodiy/storybook-preview/preview';
import { expect } from 'storybook/test';
import { ArtworkCollage } from './ArtworkCollage';

// Served by Storybook from apps/web/public/collage (see staticDirs in apps/storybook/.storybook/main.ts).
const artworks = Array.from(
  { length: 29 },
  (_, i) => `/collage/artwork-${String(i + 1).padStart(2, '0')}.webp`
);

const meta = preview.meta({
  title: 'Brand/ArtworkCollage',
  component: ArtworkCollage,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: { artworks, headline: 'Your music. Your server.', className: 'h-[900px] w-[920px]' }
});

/** The sign-in page panel, at the Figma frame's size. */
export const SignIn = meta.story({
  name: 'Sign In',
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText('Your music. Your server.')).toBeVisible();
    // The artwork is decorative: no image is exposed to assistive tech.
    await expect(canvas.queryAllByRole('img')).toHaveLength(0);
    const images = canvasElement.querySelectorAll('img');
    await expect(images).toHaveLength(56);
    // Fixed order: the first tile is the first artwork.
    await expect(images[0]).toHaveAttribute('src', artworks[0]);
  }
});

/** `order: 'random'` shuffles the artwork each time the collage mounts. Reload the story to see a new order. */
export const RandomOrder = meta.story({
  name: 'Random Order',
  args: { order: 'random' },
  play: async ({ canvasElement }) => {
    const sources = [...canvasElement.querySelectorAll('img')].map((img) =>
      img.getAttribute('src')
    );
    await expect(sources).toHaveLength(56);
    // Shuffled, but every tile is still one of the given artworks, and each one appears.
    for (const src of sources) await expect(artworks).toContain(src);
    await expect(new Set(sources).size).toBe(artworks.length);
  }
});

/** A wide, tall panel: the 5×4 block repeats so no gaps show. */
export const Large = meta.story({ args: { className: 'h-[1200px] w-[1400px]' } });

/** Narrow and short panel: the headline wraps and the grid is cropped. */
export const Small = meta.story({ args: { className: 'h-[600px] w-[480px]' } });

export const WithoutHeadline = meta.story({
  name: 'Without Headline',
  args: { headline: undefined }
});

/** Fewer than five covers still fill the grid. */
export const FewArtworks = meta.story({
  name: 'Few Artworks',
  args: { artworks: artworks.slice(0, 3) }
});

export const Empty = meta.story({
  args: { artworks: [] },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText('Your music. Your server.')).toBeVisible();
    await expect(canvasElement.querySelectorAll('img')).toHaveLength(0);
  }
});
