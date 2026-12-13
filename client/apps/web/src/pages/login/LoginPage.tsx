import { Dns } from '@material-symbols-svg/react/rounded';
import { Logo } from '@melodiy/ui';
import { LoginCollage } from './LoginCollage';
import { LoginForm } from './LoginForm';

function LoginPage() {
  return (
    <div className="flex min-h-dvh">
      <LoginCollage className="hidden flex-1 lg:block" />
      <div className="flex w-full flex-col items-center justify-center px-18 lg:items-start lg:w-[36%] lg:min-w-110 lg:max-w-150">
        <div className="flex w-full max-w-94 flex-col gap-y-5.5">
          <Logo size="large" />
          <div className="flex flex-col gap-y-1.5">
            <h1 className="font-display text-h2">Sign in</h1>
            {/* TODO: Hard Coded for now fetch from API later */}
            <p className="flex items-center gap-x-1.5 text-body text-tertiary">
              <Dns aria-hidden className="size-4.5" />
              melodiy.net
            </p>
          </div>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}

export { LoginPage };
