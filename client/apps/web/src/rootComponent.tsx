import { Outlet } from '@melodiy/router';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
import './styles.css';

export function RootComponent() {
  return (
    <>
      <Outlet />
      <TanStackRouterDevtools position="bottom-right" />
    </>
  );
}
