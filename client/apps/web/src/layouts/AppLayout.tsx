import { Link, Outlet } from '@melodiy/router';

export function AppLayout() {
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
      </div>
      <hr />
      <Outlet />
    </>
  );
}
