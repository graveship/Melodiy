import { ArtworkCollage, type ArtworkOrder } from '@melodiy/ui';

// Served from apps/web/public/collage (artwork-01.webp … artwork-29.webp). In fixed order,
// the artwork is laid out 5 per row, as in the Figma "Collage" frame.
// TODO: Serve artwork from server API from route loader
const ARTWORK_COUNT = 29;
const artworks = Array.from(
  { length: ARTWORK_COUNT },
  (_, i) => `/collage/artwork-${String(i + 1).padStart(2, '0')}.webp`
);

// TODO: Read from the admin panel setting once the API serves it.
const ARTWORK_ORDER: ArtworkOrder = 'random';

function LoginCollage({ className }: { className?: string }) {
  return <ArtworkCollage artworks={artworks} className={className} order={ARTWORK_ORDER} />;
}

export { LoginCollage };
