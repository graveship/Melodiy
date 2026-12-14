import { Outlet, useLocation } from '@melodiy/router';
import { Logo } from '@melodiy/ui';
import { AuthCollage } from './AuthCollage';

export function AuthLayout() {
  // Lets use reshuffle the collage between sign in and sign up pages
  const pathname = useLocation({ select: (location) => location.pathname });

  // TODO: Check Auth hook if user already logged in
  return (
    <div className="flex min-h-dvh">
      <AuthCollage key={pathname} className="hidden flex-1 lg:block" />
      <div className="flex w-full flex-col items-center justify-center px-18 lg:items-start lg:w-[36%] lg:min-w-110 lg:max-w-150">
        <div className="flex w-full max-w-94 flex-col gap-y-5.5">
          <Logo size="large" />
          <Outlet />
        </div>
      </div>
    </div>
  );
}
