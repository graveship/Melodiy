import { Dns } from '@material-symbols-svg/react/rounded';

function ServerHost() {
  // TODO: Hard Coded for now fetch from API later (for desktop app this is configurable)

  return (
    <p className="flex items-center gap-x-1.5 text-body text-tertiary">
      <Dns aria-hidden className="size-4.5" />
      melodiy.net
    </p>
  );
}

export { ServerHost };
