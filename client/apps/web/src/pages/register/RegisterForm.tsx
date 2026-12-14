import { Link } from '@melodiy/router';
import { Button, TextField } from '@melodiy/ui';

function RegisterForm() {
  return (
    <form className="flex w-full flex-col gap-y-5.5">
      <TextField name="username" autoComplete="username" label="Username" />
      <TextField name="password" type="password" autoComplete="new-password" label="Password" />
      <TextField
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        label="Confirm password"
      />
      <Button size="large" type="submit" className="h-12 text-button-lg">
        Create account
      </Button>
      <p className="text-center text-body-sm text-tertiary">
        Already have an account?{' '}
        <Link to="/login" className="font-bold text-primary">
          Sign in
        </Link>
      </p>
    </form>
  );
}

export { RegisterForm };
