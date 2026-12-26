import {
  CloudUpload,
  CloudUploadFill,
  Home,
  HomeFill,
  LibraryMusic,
  LibraryMusicFill,
  Search,
  SearchFill,
  Upload
} from '@material-symbols-svg/react/rounded';
import { Link } from '@melodiy/router';
import { Button, Logo, NavItem } from '@melodiy/ui';
import { PlaylistContainer } from './PlaylistContainer';

function Sidebar() {
  return (
    <aside className="flex h-full w-66 shrink-0 flex-col border-subtle border-r">
      <Logo
        className="mx-6 mt-6 mb-5 self-start rounded-xs outline-none focus-visible:ring-2 focus-visible:ring-focus"
        render={<Link to="/" />}
      />

      <nav aria-label="Main">
        <ul className="flex flex-col gap-0.5 px-3">
          <li>
            <NavItem to="/" icon={<Home />} activeIcon={<HomeFill />}>
              Home
            </NavItem>
          </li>
          <li>
            <NavItem to="/search" icon={<Search />} activeIcon={<SearchFill />}>
              Search
            </NavItem>
          </li>
          <li>
            <NavItem to="/library" icon={<LibraryMusic />} activeIcon={<LibraryMusicFill />}>
              Library
            </NavItem>
          </li>
          <li>
            <NavItem to="/uploads" icon={<CloudUpload />} activeIcon={<CloudUploadFill />}>
              Your uploads
            </NavItem>
          </li>
        </ul>
      </nav>

      <PlaylistContainer />

      <div className="flex flex-col border-subtle border-t px-6 pt-4 pb-5">
        {/* TODO: Open the upload modal */}
        <Button variant="tonal" size="large" leadingIcon={<Upload />}>
          Upload music
        </Button>
      </div>
    </aside>
  );
}

export { Sidebar };
