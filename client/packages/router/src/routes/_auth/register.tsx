import { createFileRoute } from '@tanstack/react-router';
import { pageTitle } from '#/pageTitle.ts';

export const Route = createFileRoute('/_auth/register')({
  head: () => ({ meta: [{ title: pageTitle('Create account') }] })
});
