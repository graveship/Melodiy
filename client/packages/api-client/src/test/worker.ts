import { setupWorker } from 'msw/browser';

/**
 * The MSW worker every test in this package shares. Add handlers in a test with `worker.use(...)`;
 * `setup.ts` starts it and resets the handlers after each test.
 */
export const worker = setupWorker();
