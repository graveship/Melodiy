import { AuthHeader } from '#/layouts/auth/AuthHeader.tsx';
import { LoginForm } from './LoginForm';

function LoginPage() {
  return (
    <>
      <AuthHeader title="Sign in" />
      <LoginForm />
    </>
  );
}

export { LoginPage };
