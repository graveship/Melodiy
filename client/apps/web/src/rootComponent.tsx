import { HeadContent, Outlet } from '@melodiy/router';
import { TanStackDevtools } from '@tanstack/react-devtools';
import { formDevtoolsPlugin } from '@tanstack/react-form-devtools';
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools';
import './styles.css';

export function RootComponent() {
  return (
    <>
      <HeadContent />
      <Outlet />
      <TanStackDevtools
        plugins={[
          { name: 'TanStack Router', render: <TanStackRouterDevtoolsPanel /> },
          formDevtoolsPlugin()
        ]}
      />
    </>
  );
}
