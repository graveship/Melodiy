import { Home, HomeFill, Search, SearchFill } from '@material-symbols-svg/react/rounded';
import { TestRouter } from '@melodiy/router/testing';
import preview from '@melodiy/storybook-preview/preview';
import { expect, waitFor } from 'storybook/test';
import { NavItem } from './NavItem';

const meta = preview.meta({
  component: NavItem,
  tags: ['autodocs'],
  // The router starts on "/", so only an item that links there is active
  decorators: [
    (Story) => (
      <TestRouter>
        <div className="w-60">
          <Story />
        </div>
      </TestRouter>
    )
  ]
});

export const Active = meta.story({
  args: { to: '/', icon: <Home />, activeIcon: <HomeFill />, children: 'Home' },
  play: async ({ canvas }) => {
    const link = await canvas.findByRole('link', { name: 'Home' });
    await expect(link).toHaveAttribute('aria-current', 'page');
  }
});

export const Inactive = meta.story({
  args: { to: '/search', icon: <Search />, activeIcon: <SearchFill />, children: 'Search' },
  play: async ({ canvas }) => {
    const link = await canvas.findByRole('link', { name: 'Search' });
    await expect(link).not.toHaveAttribute('aria-current');
  }
});

/** Clicking an item makes it the current page and swaps both icons. */
export const Navigation = meta.story({
  render: () => (
    <nav aria-label="Main" className="flex flex-col gap-0.5">
      <NavItem
        to="/"
        icon={<Home data-testid="home-outlined" />}
        activeIcon={<HomeFill data-testid="home-filled" />}
      >
        Home
      </NavItem>
      <NavItem
        to="/search"
        icon={<Search data-testid="search-outlined" />}
        activeIcon={<SearchFill data-testid="search-filled" />}
      >
        Search
      </NavItem>
    </nav>
  ),
  play: async ({ canvas, userEvent }) => {
    const search = await canvas.findByRole('link', { name: 'Search' });
    await expect(canvas.getByTestId('home-filled')).toBeVisible();
    await expect(canvas.getByTestId('search-outlined')).toBeVisible();

    await userEvent.click(search);

    await waitFor(() => expect(search).toHaveAttribute('aria-current', 'page'));
    await expect(canvas.getByTestId('search-filled')).toBeVisible();
    await expect(canvas.getByTestId('home-outlined')).toBeVisible();
    await expect(canvas.queryByTestId('home-filled')).not.toBeInTheDocument();
  }
});
