// MSW handlers and Faker responses that Orval generates from the OpenAPI document (`mock` in orval.config.ts).
// Exposed as "@melodiy/api-client/mocks", apart from the main entry, so the app never bundles Faker or MSW.

// Each handler and response factory, for overrides: `getLoginMockHandler(response)`. A new tag needs a line here.
export * from './generated/endpoints/authentication/authentication.msw';
// One `get<Tag>Mock()` per tag: every handler of that tag, answering 200 with Faker data.
export * from './generated/endpoints/index.msw';
