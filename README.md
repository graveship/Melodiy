# Melodiy

## Deploying

Melodiy serves plain HTTP on port 8080 and does not handle TLS itself. Run it behind your own HTTPS reverse proxy, such as Caddy or nginx. 

Caddy Example:

```caddyfile
melodiy.net {
	reverse_proxy 127.0.0.1:8080
}
```

## API client generation

The frontend's API client is generated from the server's OpenAPI document:

1. A Debug build of `server/Melodiy.Web` writes `client/packages/api-client/schema/openapi.json` this file is committed.
2. Turbo's `generate` task runs Orval which writes `client/packages/api-client/src/generated/`. This folder is git-ignored and regenerated before `dev`, `build`, `typecheck` and `test`. Besides the React Query hooks and models, Orval writes MSW handlers with Faker responses for every endpoint, which stories and tests import from `@melodiy/api-client/mocks`.

After changing an endpoint, build the server in Debug and commit the updated `openapi.json` together with the server change.

TODO: add a PR check that rebuilds the schema and fails if the committed `openapi.json` is out of date.
