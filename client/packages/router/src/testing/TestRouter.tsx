import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider
} from '@tanstack/react-router';
import { createContext, type ReactNode, useContext, useState } from 'react';

const ContentContext = createContext<ReactNode>(null);

/** One route that matches every path, so any link in a story can be clicked. */
function createTestRouter(path: string) {
  const rootRoute = createRootRoute({ component: () => useContext(ContentContext) });
  const anyRoute = createRoute({ getParentRoute: () => rootRoute, path: '$' });

  return createRouter({
    routeTree: rootRoute.addChildren([anyRoute]),
    history: createMemoryHistory({ initialEntries: [path] })
  });
}

type TestRouterProps = {
  /** The path the router starts on. */
  path?: string;
  children: ReactNode;
};

/**
 * Lets stories and tests render components that use `Link` or router hooks. It keeps its location
 * in memory and has none of the app's routes, so nothing loads and no session is needed.
 */
function TestRouter({ path = '/', children }: TestRouterProps) {
  const [router] = useState(() => createTestRouter(path));

  return (
    <ContentContext value={children}>
      <RouterProvider router={router} />
    </ContentContext>
  );
}

export { TestRouter };
