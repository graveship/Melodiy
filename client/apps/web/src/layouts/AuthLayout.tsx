import { Outlet } from '@melodiy/router';

export function AuthLayout() {
  // TODO: Check Auth hook if user already logged in
  return <Outlet />;
}
