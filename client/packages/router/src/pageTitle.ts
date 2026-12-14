export const APP_NAME = 'Melodiy';

/** The document title for a page: `pageTitle('Sign in')` gives `Sign in · Melodiy`. */
export function pageTitle(name: string) {
  return `${name} · ${APP_NAME}`;
}
