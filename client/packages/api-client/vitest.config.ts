import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// Tests run in headless Chromium, so navigator.locks, XHR and same-origin URLs are real.
// MSW's worker (public/mockServiceWorker.js) answers the API.
export default defineConfig({
  test: {
    name: 'api-client',
    include: ['src/**/*.test.ts'],
    setupFiles: ['src/test/setup.ts'],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }]
    }
  }
});
