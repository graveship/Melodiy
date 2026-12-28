import { sessionQuery, setSession, useLogout } from '@melodiy/api-client';
import { Navigate, Outlet } from '@melodiy/router';
import { Button } from '@melodiy/ui';
import { useQuery } from '@tanstack/react-query';
import { Sidebar } from './sidebar/Sidebar';

// @ts-expect-error TS6133: unused for now
// biome-ignore lint/correctness/noUnusedVariables: Temporary will be moved to navbar
function SignOutButton() {
  // Sign out locally even if the server call fails (cookie already gone, offline).
  const logout = useLogout({
    mutation: { networkMode: 'always', onSettled: () => setSession(null) }
  });

  return (
    <Button variant="ghost" loading={logout.isPending} onClick={() => logout.mutate()}>
      Sign out
    </Button>
  );
}

export function AppLayout() {
  const { data: session } = useQuery(sessionQuery);
  if (!session) return <Navigate to="/login" />;

  return (
    <div className="flex h-dvh">
      <Sidebar />
      <main className="min-w-0 flex-1 overflow-y-auto" data-scroll-restoration-id="main">
        <Outlet />
      </main>
    </div>
  );
}
