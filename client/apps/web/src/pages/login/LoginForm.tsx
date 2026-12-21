import { getErrorStatus, setSession, useLogin } from '@melodiy/api-client';
import { getRouteApi, Link, useRouter } from '@melodiy/router';
import { useAppForm } from '@melodiy/ui';
import z from 'zod';

const schema = z.object({
  username: z
    .string()
    .min(3, 'Usernames need at least 3 characters.')
    .max(30, 'Usernames can be at most 30 characters.'),
  password: z.string().min(1, 'Enter your password.')
});

const route = getRouteApi('/_auth/login');

const LOGIN_FAILED = 'Incorrect username or password.';
const REQUEST_FAILED = "Couldn't sign you in. Try again in a moment.";

function LoginForm() {
  const { redirect } = route.useSearch();
  const router = useRouter();
  const login = useLogin();

  const { AppField, AppForm, Subscribe, SubmitButton, handleSubmit } = useAppForm({
    defaultValues: { username: '', password: '' },
    validators: {
      onChange: schema,
      onSubmitAsync: async ({ value }) => {
        try {
          setSession(await login.mutateAsync({ data: value }));
          return undefined;
        } catch (error) {
          return { login: getErrorStatus(error) === 401 ? LOGIN_FAILED : REQUEST_FAILED };
        }
      }
    },
    onSubmit: () => router.history.push(redirect ?? '/')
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
        <Subscribe selector={(state) => state.errorMap.onSubmit}>
          {(errorMap) => (
            <>
              <AppField name="username">
                {({ TextField }) => (
                  <TextField label="Username" autoComplete="username" invalid={Boolean(errorMap)} />
                )}
              </AppField>
              <AppField name="password">
                {({ TextField }) => (
                  <TextField
                    label="Password"
                    type="password"
                    autoComplete="current-password"
                    error={errorMap ? errorMap.login : undefined}
                  />
                )}
              </AppField>
            </>
          )}
        </Subscribe>
        <SubmitButton size="large" className="h-12 text-button-lg">
          Sign in
        </SubmitButton>
        <p className="text-center text-body-sm text-tertiary">
          New here?{' '}
          <Link to="/register" className="font-bold text-primary">
            Create an account
          </Link>
        </p>
      </AppForm>
    </form>
  );
}

export { LoginForm };
