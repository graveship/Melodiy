import { Link, type LinkProps } from '@melodiy/router';
import type { ReactNode } from 'react';

type NavItemProps = {
  to: LinkProps['to'];
  icon: ReactNode;
  activeIcon: ReactNode;
  children: ReactNode;
};

function NavItem({ to, icon, activeIcon, children }: NavItemProps) {
  return (
    <Link
      to={to}
      className="flex h-10.5 items-center gap-3.5 rounded-3xl px-3 text-label-lg text-nav outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-focus data-[status=active]:bg-surface-hover data-[status=active]:text-primary [&_svg]:size-5.5 [&_svg]:shrink-0"
    >
      {({ isActive }) => (
        <>
          {isActive ? activeIcon : icon}
          <span>{children}</span>
        </>
      )}
    </Link>
  );
}

export { NavItem };
