import { createRootRoute, Link } from '@tanstack/react-router';
import { APP_NAME } from '#/pageTitle.ts';

export const Route = createRootRoute({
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
