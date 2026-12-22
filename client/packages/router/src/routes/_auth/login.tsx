import { createFileRoute } from '@tanstack/react-router';
import { pageTitle } from '#/pageTitle.ts';

export const Route = createFileRoute('/_auth/login')({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => ({
    // Only paths on this site
    redirect:
      typeof search.redirect === 'string' && /^\/(?!\/)/.test(search.redirect)
        ? search.redirect
        : undefined
  }),
  head: () => ({ meta: [{ title: pageTitle('Sign in') }] })
});
