import { createFileRoute } from '@tanstack/react-router';
import { pageTitle } from '#/pageTitle.ts';

export const Route = createFileRoute('/_auth/login')({
  head: () => ({ meta: [{ title: pageTitle('Sign in') }] })
});
