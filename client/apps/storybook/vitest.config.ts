import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// Every story in .storybook/main.ts runs as a test in headless Chromium; play functions are its assertions.
// See https://storybook.js.org/docs/writing-tests/integrations/vitest-addon
export default defineConfig({
  plugins: [storybookTest({ configDir: fileURLToPath(new URL('.storybook', import.meta.url)) })],
  // Stories that use the router import these. Vite would only find them mid-run and reload the page,
  // which fails the running tests whenever its cache is empty, as on CI.
  optimizeDeps: {
    include: [
      '@melodiy/ui > @melodiy/router > @tanstack/react-router',
      '@melodiy/ui > @melodiy/router > @tanstack/react-query',
      '@melodiy/ui > @melodiy/router > @melodiy/api-client > axios'
    ]
  },
  test: {
    name: 'storybook',
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }]
    }
  }
});
