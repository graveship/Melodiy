## Target screens

The web app targets desktop and laptop screens. Phones will get a separate mobile app, so design and check layouts at desktop and laptop sizes, and leave out mobile navigation and phone breakpoints.

## Package layers

Dependencies only point down this list. Never import "upwards", or Turborepo stops with a cyclic-dependency error.

1. `apps/web`, `apps/storybook`: apps; nothing imports them.
2. `@melodiy/player` (and other feature packages): may import `@melodiy/ui`.
3. `@melodiy/ui`: base components (buttons, switches, images…). Never imports `player`.
4. `@melodiy/storybook-preview`: the shared Storybook preview. Never imports `ui`, `player` or any package with stories.
5. `@melodiy/tokens`: design tokens as CSS only (`index.css` = fonts + Tailwind + `theme.css`).

Components only use Tailwind class names; they never import the tokens CSS. Each app's entry CSS imports `@melodiy/tokens` (fonts, Tailwind and the theme, in the right order) and adds a `@source` for every package it renders (see `apps/web/src/styles.css`). A new package with components needs a `@source` line in `apps/web/src/styles.css`; Storybook's entry CSS already scans all of `packages/`.

## Imports

Import from the same folder or a subfolder with a relative path and no extension: `./LoginForm`. Reach anything else through the package's `#/` alias (its `imports` in `package.json`), with the file extension, which `#/` imports require: `#/layouts/auth/AuthHeader.tsx`. Never write `../`; Biome rejects it.

## Storybook

Storybook runs from `apps/storybook`; stories sit next to their components in `packages/*/src` (for example `packages/ui/src/components/inputs/Button.stories.tsx`).

Run every Storybook CLI command from `apps/storybook`, where Storybook is installed, never from the repo root. A skill that says `npx storybook <command>` means:

```sh
pnpm --filter @melodiy/storybook exec storybook <command>
```

### Story format: CSF Factories (overrides `/write-stories`)

This project writes stories with CSF Factories. `/write-stories` can't see that, because `apps/storybook/.storybook/preview.tsx` only re-exports the real preview, so it says to use `Meta`/`StoryObj`. Ignore that rule and follow this one:

```tsx
import preview from '@melodiy/storybook-preview/preview';
import { Button } from './Button';

const meta = preview.meta({ component: Button });

export const Primary = meta.story({ args: { variant: 'primary' } });
export const Large = Primary.extend({ args: { size: 'large' } });
```

- Import `preview` from exactly `@melodiy/storybook-preview/preview`. Storybook only accepts a preview import whose path ends in `/preview`.
- Never import `Meta`, `StoryObj` or anything from `apps/storybook`.
- Import `fn`, `expect`, `mocked` and `sb` from `storybook/test`, as the skill says.
- A package that gets its first stories needs `@melodiy/storybook-preview: workspace:*` and `storybook: catalog:` in its `devDependencies`.
- Module mocks (`sb.mock(...)`) that `/write-stories` says to put in `.storybook/preview.tsx` go in `apps/storybook/.storybook/preview.tsx`, above the re-export, never in `@melodiy/storybook-preview`.
- Shared parameters, decorators and add-ons go in `packages/storybook-preview/src/preview.ts`.

### Workflow

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project, in the story format above.
3. Check the stories compile, render and pass:
   ```sh
   pnpm --filter <package> typecheck            # stories type-check against their components
   pnpm --filter @melodiy/storybook build       # every story builds
   pnpm test                                    # every story and unit test passes (see Tests)
   pnpm check                                   # Biome lint and format
   ```
4. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

## Tests

Run `pnpm test` from `client/`. A change is done when every test passes. Tests run in headless Chromium through Vitest browser mode; on a new machine, install it once with `pnpm --filter @melodiy/storybook exec playwright install chromium`.

- Stories are the component tests: `@storybook/addon-vitest` (`apps/storybook/vitest.config.ts`) runs every story, so a story without a `play` function is still a render check. Put behaviour in `play` functions: drive the component, then assert what the user sees and which `fn()` callbacks fired.
- Logic outside components gets a Vitest test beside its file (`apiClient.ts` → `apiClient.test.ts`), with a `vitest.config.ts` and a `test` script in its package. Mock the API with MSW: in `packages/api-client`, add handlers to the shared `worker` from `#/test/worker.ts` with `worker.use(...)`. Its setup file (`src/test/setup.ts`) starts it, resets the handlers after each test, and fails any `/api/` request without a handler as a network error. A new package that tests against the API copies this setup and the worker script in `public/`. For a real endpoint, use the handlers Orval generates from the OpenAPI document, imported from `@melodiy/api-client/mocks` (`getLoginMockHandler(response)` answers 200 with `response`, or with Faker data when it gets none). Write the handler yourself only for a status the generated ones can't return, such as a 401, as `packages/api-client/src/http/apiClient.test.ts` does.
- Prove a new test by briefly breaking the code it covers: it goes red, then revert.

## Routes

Every page that needs a signed-in user goes under `packages/router/src/routes/_app/`, whose `beforeLoad` redirects signed-out users to `/login`. Only sign-in pages go under `_auth/`. A route file outside these two folders is public.
