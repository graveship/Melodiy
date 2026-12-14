import { ServerHost } from './ServerHost';

function AuthHeader({ title }: { title: string }) {
  return (
    <div className="flex flex-col gap-y-1.5">
      <h1 className="font-display text-h2">{title}</h1>
      <ServerHost />
    </div>
  );
}

export { AuthHeader };
