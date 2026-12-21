import type { QueryClient } from '@tanstack/react-query';
import { createRootRouteWithContext, Link } from '@tanstack/react-router';
import { APP_NAME } from '#/pageTitle.ts';

export interface RouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({ meta: [{ title: APP_NAME }] }),
  notFoundComponent: () => {
    return (
      <div>
        <p>Component not found!</p>
        <Link to="/">Home</Link>
      </div>
    );
  }
});
