import { queryClient } from '@melodiy/api-client';
import { Outlet, type RouterIds, router } from '@melodiy/router';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import ReactDOM from 'react-dom/client';
import { AppLayout } from './layouts/AppLayout';
import { AuthLayout } from './layouts/auth/AuthLayout';
import { HomePage } from './pages/home/HomePage';
import { LoginPage } from './pages/login/LoginPage';
import { RegisterPage } from './pages/register/RegisterPage';
import { RootComponent } from './rootComponent';

// Not lazy loaded for simplicity, but you could expose from your library component
// individually, and enforce here to use react lazy components via typings
// so that you have code splitting
const routerMap = {
  // App
  '/_app': AppLayout,
  '/_app/': HomePage,
  '/_app/search': HomePage,
  '/_app/library': HomePage,
  '/_app/uploads': HomePage,

  // Auth
  '/_auth': AuthLayout,
  '/_auth/login': LoginPage,
  '/_auth/register': RegisterPage,

  // Root
  __root__: RootComponent
} as const satisfies Record<RouterIds, (() => React.ReactElement) | null>;

function EmptyComponent() {
  return <Outlet />;
}

// Map over routes and update views
Object.entries(routerMap).forEach(([path, component]) => {
  const foundRoute = router.routesById[path as RouterIds];
  foundRoute.update({
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    component: component ?? EmptyComponent
  });
});

// And you can do the same logic with custom error pages, and any other properties
const errorComponentMap = {
  '/_app': null,
  '/_app/': null,
  '/_auth': null,
  '/_auth/login': null,
  '/_auth/register': null,
  '/_app/search': null,
  '/_app/library': null,
  '/_app/uploads': null,
  __root__: null
} as const satisfies Record<RouterIds, React.ComponentType<unknown> | null>;

Object.entries(errorComponentMap).forEach(([path, component]) => {
  if (!component) {
    return;
  }

  const foundRoute = router.routesById[path as RouterIds];
  foundRoute.update({
    errorComponent: component
  });
});

// biome-ignore lint/style/noNonNullAssertion: <tanstack router default code>
const rootElement = document.getElementById('app')!;

if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
