# Melodiy

- `client/`: the web app, a pnpm + Turborepo monorepo. Before you change files in `client/`, read `client/AGENTS.md`.
- `server/`: the ASP.NET Core API (.NET 10), with an Aspire AppHost for local development. Before you change files in `server/`, read `server/AGENTS.md`.

In production the server also serves the built client: `server/Dockerfile` builds both into one image, with the client in `wwwroot`. `compose.yml` runs the published image; `compose.dev.yml` builds `server/Dockerfile` locally.

## API contract

The client's API hooks and models are generated from the server's OpenAPI document, so an endpoint change is one change across both folders. How the generation works: README.md, "API client generation".

After you change anything that reaches the OpenAPI document (a controller, route, request or response contract, `[ProducesResponseType]`), build `server/Melodiy.Web` in Debug. The build writes `client/packages/api-client/schema/openapi.json`. Done when its diff shows exactly the contract change you meant. The user regenerates the client, typechecks and commits.

If Visual Studio is running Melodiy.Web, its bin DLLs are locked and the build fails. Build into a temp folder instead; the spec still goes to the client:

```sh
dotnet build server/Melodiy.Web -p:OutDir=<temp dir>/
```
