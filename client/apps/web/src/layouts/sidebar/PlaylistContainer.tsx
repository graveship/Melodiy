import { Add, Sort } from '@material-symbols-svg/react/rounded';
import { LibraryItem } from '@melodiy/ui';

function PlaylistContainer() {
  return (
    <section aria-labelledby="sidebar-playlists" className="flex flex-1 flex-col min-h-0">
      <div className="flex flex-row justify-between p-6 pb-2.5 items-center">
        <h2 id="sidebar-playlists" className="text-faint text-overline uppercase">
          Playlists
        </h2>

        <div className="flex flex-row text-soft gap-1.5">
          {/* TODO: Sort the playlists */}
          <button
            type="button"
            aria-label="Sort playlists"
            className="cursor-pointer rounded-xs outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-focus"
          >
            <Sort size={20} />
          </button>

          {/* TODO: Open the create playlist dialog */}
          <button
            type="button"
            aria-label="Create playlist"
            className="cursor-pointer rounded-xs outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-focus"
          >
            <Add size={20} />
          </button>
        </div>
      </div>

      <ul className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3">
        <li>
          <LibraryItem
            title="Cudi"
            subtitle="Playlist · graveship"
            src="/collage/artwork-09.webp"
          />
        </li>
        <li>
          <LibraryItem
            title="Eternal Atake"
            subtitle="Album · Lil Uzi Vert"
            src="/collage/artwork-22.webp"
          />
        </li>
        <li>
          <LibraryItem
            title="Ricch"
            subtitle="Playlist · graveship"
            src="/collage/artwork-04.webp"
          />
        </li>
        <li>
          <LibraryItem title="2000" subtitle="Album · Joey Bada$$" src="/collage/artwork-10.webp" />
        </li>
        <li>
          <LibraryItem
            title="1 Up Top Ahk"
            subtitle="Album · Mozzy"
            src="/collage/artwork-02.webp"
          />
        </li>
      </ul>
    </section>
  );
}

export { PlaylistContainer };
