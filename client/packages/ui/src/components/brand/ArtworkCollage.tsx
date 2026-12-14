import { type ComponentProps, type ReactNode, useMemo } from 'react';
import { cn } from '#/lib/utils.ts';

/** `fixed` keeps the given order; `random` shuffles it each time the collage mounts. */
type ArtworkOrder = 'fixed' | 'random';

type ArtworkCollageProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** Image URLs, laid out row by row, five per row. Purely decorative: hidden from screen readers. */
  artworks: string[];
  /** Whether the artwork keeps the given order or is shuffled. Defaults to `fixed`. */
  order?: ArtworkOrder;
  /** Headline shown at the bottom left, over the fade. */
  headline?: ReactNode;
};

// The Figma frame (920×900) shows a 5×4 block of artwork. The extra rows and columns
// repeat that block so the tilted grid still covers the panel on wide or tall screens.
// The grid is a fixed size, sized for the largest panel we support: 1960×1600, the
// collage on a 2560×1600 screen. Smaller panels crop it and show fewer covers.
// Keep COLUMNS in step with `grid-cols-[repeat(10,…)]` below.
const PATTERN_COLUMNS = 5;
const COLUMNS = 10;
const ROWS = 12;

/** Fisher–Yates shuffle into a new array. */
function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    // i and j are in range, so both reads are defined.
    [result[i], result[j]] = [result[j] as T, result[i] as T];
  }
  return result;
}

/**
 * A tilted wall of album artwork that fades into the app background, with an optional
 * headline. It fills its parent, which must have a size (e.g. a flex child of a `min-h-dvh` row).
 */
function ArtworkCollage({
  artworks,
  order = 'fixed',
  headline,
  className,
  ...props
}: ArtworkCollageProps) {
  // Shuffled once per mount (or when the list or order changes), not on every render.
  const ordered = useMemo(
    () => (order === 'random' ? shuffle(artworks) : artworks),
    [artworks, order]
  );

  const patternRows = Math.max(1, Math.ceil(ordered.length / PATTERN_COLUMNS));
  const tiles =
    ordered.length === 0
      ? []
      : Array.from({ length: ROWS * COLUMNS }, (_, i) => {
          const row = Math.floor(i / COLUMNS) % patternRows;
          const col = (i % COLUMNS) % PATTERN_COLUMNS;
          return ordered[(row * PATTERN_COLUMNS + col) % ordered.length];
        });

  return (
    <div className={cn('relative isolate overflow-hidden bg-app', className)} {...props}>
      <div
        aria-hidden
        className="absolute -top-[99px] -left-[78px] grid w-max -rotate-6 grid-cols-[repeat(10,206px)] gap-3 opacity-55"
      >
        {tiles.map((src, i) => (
          <img
            key={i}
            alt=""
            className="size-[206px] rounded-4xl object-cover"
            decoding="async"
            draggable={false}
            src={src}
          />
        ))}
      </div>
      <div className="absolute inset-0 bg-linear-to-r from-(--background-color-app)/20 to-(--background-color-app)" />
      {headline && (
        <p className="absolute bottom-14 left-14 max-w-140 pr-14 font-display text-display-marketing text-primary">
          {headline}
        </p>
      )}
    </div>
  );
}

export { ArtworkCollage, type ArtworkCollageProps, type ArtworkOrder };
