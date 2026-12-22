# Server

- `Melodiy.Features`: all feature code, one folder per feature (`Authentication/`, `User/`); shared code in `Common/`.
- `Melodiy.Web`: the host. `Program.cs`, one `Add<Feature>Services()` extension per feature in `DependencyServices/`, the exception handler and the OpenAPI conventions.
- `Melodiy.AppHost`: Aspire for local development. It starts Postgres and Redis and passes the connection string to Melodiy.Web. Running Melodiy.Web without it needs the connection string as a user secret: `server/README.md`.

## Features

A feature folder holds its controller and the subfolders `Contracts/` (Requests, Models, Responses; their rules are in `server/README.md`, "Contracts"), `Entities/`, `Services/` (interface + implementation), `Validators/` and `Mappers/` (Mapperly).

Register a new feature's services in a new `Add<Feature>Services()` extension in `Melodiy.Web/DependencyServices/` and chain it in `Program.cs`. Validators and entity configurations register themselves by assembly scan.

## Endpoints

- Controllers inherit `BaseController` and route under `api/` (`[Route("api/auth")]`). Every path outside `/api` falls through to the client's `index.html`.
- Every action requires a signed-in user (a fallback authorization policy). Mark public actions `[AllowAnonymous]`.
- Name every action: `[HttpPost("login", Name = "Login")]`. The name becomes the operationId, which Orval turns into the hook name (`useLogin`); the controller's name becomes the endpoint folder in `@melodiy/api-client`.
- Return `ActionResult<TResponse>` with a `Contracts/Responses` type, so the spec carries the body type.

## Errors

Signal an error by throwing `ApiException(HttpStatusCode.X, "message")`, from a service or a controller. `GlobalExceptionHandler` turns it into ProblemDetails with the message as the title, which reaches the client. `BaseController`'s `NotFound(message)` and `BadRequest(message)` throw the same exception. Any other exception becomes a 500 with a generic title (`ArgumentException`: 400).

## Validation

Every request type gets an `AbstractValidator<TRequest>` in the feature's `Validators/`. It registers and runs automatically, so an invalid request returns 400 `ValidationProblemDetails` before the action runs. Rules shared between validators are extension members, as in `AuthenticationValidationRules.cs`.

## OpenAPI responses

Every action gets ProblemDetails responses for 400 and 500, plus 401 unless it is `[AllowAnonymous]`, and a 200 when it declares no success response (`Program.cs`, `DefaultSuccessResponseConvention`). Declare `[ProducesResponseType<ProblemDetails>(StatusCodes.StatusXxx, "application/problem+json")]` only for any other error the action or its services throw themselves: 409 on Register, 401 on the anonymous Login. The spec is the contract the client is written against, so it lists exactly the statuses the action returns.

## Spec generation at build time

A Debug build runs `Program.cs` in a separate tool process to write the spec, with no database and no secrets. Startup code that reads a secret or touches the database checks `OpenApiDocumentGeneration.IsRunning` and skips or mocks that step, as `Program.cs` and `MelodiyDbContextServiceExtensions` do; without the check the Debug build fails.

## Database (EF Core, Postgres)

- Entities live in the feature's `Entities/` and inherit `BaseEntity`, whose `CreatedAt`/`UpdatedAt` are set on save. Configure each with an `IEntityTypeConfiguration<T>` beside it, and add its `DbSet` to `MelodiyDbContext`.
- Text compared case-insensitively, like usernames, uses `.UseCollation("ai_ci")`.
- After a model change, add a migration with a snake_case name (`user_sessions`); the command is in `server/README.md`. Migrations apply on startup (`Database.Migrate()`), so read the generated `Up` and `Down` before you finish: they run against production as soon as the image ships.
