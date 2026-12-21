import { getErrorStatus, setSession, useRegister } from '@melodiy/api-client';
import { Link } from '@melodiy/router';
import { useAppForm } from '@melodiy/ui';
import { useNavigate } from '@tanstack/react-router';
import z from 'zod';

// Mirrors the backend's RegisterRequestValidator (production rules).
const schema = z
  .object({
    username: z
      .string()
      .min(3, 'Usernames need at least 3 characters.')
      .max(30, 'Usernames can be at most 30 characters.')
      .regex(/^[a-zA-Z0-9]+$/, 'Usernames can only contain letters and numbers.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter.')
      .regex(/[0-9]/, 'Password must contain at least one number.')
      .regex(/[^a-zA-Z0-9]/, 'Password must contain at least one special character.'),
    confirmPassword: z.string().min(1, 'Confirm your password.')
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords don't match.",
    path: ['confirmPassword']
  });

const USERNAME_TAKEN = 'That username is taken.';
const REQUEST_FAILED = "Couldn't create your account. Try again in a moment.";

function RegisterForm() {
  const navigate = useNavigate();
  const register = useRegister();

  const { AppField, AppForm, SubmitButton, handleSubmit } = useAppForm({
    defaultValues: { username: '', password: '', confirmPassword: '' },
    validators: {
      onChange: schema,
      onSubmitAsync: async ({ value: { username, password } }) => {
        try {
          setSession(await register.mutateAsync({ data: { username, password } }));
          return undefined;
        } catch (error) {
          if (getErrorStatus(error) === 409) return { fields: { username: USERNAME_TAKEN } };
          return { fields: { confirmPassword: REQUEST_FAILED } };
        }
      }
    },
    onSubmit: () => navigate({ to: '/' })
  });

  return (
    <form
      className="flex w-full flex-col gap-y-5.5"
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void handleSubmit();
      }}
    >
      <AppForm>
        <AppField name="username">
          {({ TextField }) => <TextField label="Username" autoComplete="username" />}
        </AppField>
        <AppField name="password">
          {({ TextField }) => (
            <TextField label="Password" type="password" autoComplete="new-password" />
          )}
        </AppField>
        <AppField name="confirmPassword">
          {({ TextField }) => (
            <TextField label="Confirm password" type="password" autoComplete="new-password" />
          )}
        </AppField>
        <SubmitButton size="large" className="h-12 text-button-lg">
          Create account
        </SubmitButton>
        <p className="text-center text-body-sm text-tertiary">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-primary">
            Sign in
          </Link>
        </p>
      </AppForm>
    </form>
  );
}

export { RegisterForm };
