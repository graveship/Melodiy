import { HeadContent, Outlet } from '@melodiy/router';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
import './styles.css';

export function RootComponent() {
  return (
    <>
      <HeadContent />
      <Outlet />
      <TanStackRouterDevtools position="bottom-right" />
    </>
  );
}
