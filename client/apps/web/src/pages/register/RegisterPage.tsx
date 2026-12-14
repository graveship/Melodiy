import { AuthHeader } from '#/layouts/auth/AuthHeader.tsx';
import { RegisterForm } from './RegisterForm';

function RegisterPage() {
  return (
    <>
      <AuthHeader title="Create account" />
      <RegisterForm />
    </>
  );
}

export { RegisterPage };
