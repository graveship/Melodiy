import { sessionQuery } from '@melodiy/api-client';
import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/_app')({
  // The first navigation restores the session from the refresh cookie
  beforeLoad: async ({ context, location }) => {
    if (!(await context.queryClient.query(sessionQuery))) {
      throw redirect({ to: '/login', search: { redirect: location.href } });
    }
  }
});
