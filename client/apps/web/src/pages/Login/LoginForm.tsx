import { Link } from '@melodiy/router';
import { Button, TextField } from '@melodiy/ui';

function LoginForm() {
  return (
    <form className="flex w-full flex-col gap-y-5.5">
      <TextField name="username" autoComplete="username" label="Username" />
      <TextField name="password" type="password" autoComplete="current-password" label="Password" />
      <Button size="large" type="submit" className="h-12 text-button-lg">
        Sign in
      </Button>
      <p className="text-center text-body-sm text-tertiary">
        New here?{' '}
        <Link to="/register" className="font-bold text-primary">
          Create an account
        </Link>
      </p>
    </form>
  );
}

export { LoginForm };
