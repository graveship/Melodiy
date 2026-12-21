import { sessionQuery, setSession, useLogout } from '@melodiy/api-client';
import { Link, Navigate, Outlet } from '@melodiy/router';
import { Button } from '@melodiy/ui';
import { useQuery } from '@tanstack/react-query';

// TODO: Temporary will be moved to navbar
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
    <>
      <div className="p-2 flex gap-2 text-lg">
        <Link
          to="/"
          activeProps={{
            className: 'font-bold'
          }}
          activeOptions={{ exact: true }}
        >
          Posts list (Header)
        </Link>
        <SignOutButton />
      </div>
      <hr />
      <Outlet />
    </>
  );
}
