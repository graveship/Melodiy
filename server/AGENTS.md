# Server

- `Melodiy.Features`: all feature code, one folder per feature (`Authentication/`, `User/`); shared code in `Common/`.
- `Melodiy.Web`: the host. `Program.cs`, one `Add<Feature>Services()` extension per feature in `DependencyServices/`, the exception handler and the OpenAPI conventions.
- `Melodiy.AppHost`: Aspire for local development. It starts Postgres and Redis and passes the connection string to Melodiy.Web. Running Melodiy.Web without it needs the connection string as a user secret: `server/README.md`.
- `Melodiy.Tests`: integration and unit tests ("Tests" below).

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

## Tests

`Melodiy.Tests` (xUnit v3). Run `dotnet test --project server/Melodiy.Tests` with Docker running; done when every test passes. The `--project` form is required: the root `global.json` opts into Microsoft.Testing.Platform.

- Integration tests are the default: the real app (`MelodiyApiFactory`, a `WebApplicationFactory<Program>`) against a real Postgres from Testcontainers, so collations, the fallback auth policy, validation and ProblemDetails are all real. Put them in `Integration/<Feature>/`, take `MelodiyApiFactory` in the constructor, and start from `factory.CreateSignedInUserAsync()`.
- The database is shared by every test and never reset: each test creates its own data (`TestData.UniqueUsername()`) and asserts only on that.
- Unit tests are for pure logic with many branches (validators via `TestValidate`, token generation via `FakeTimeProvider`). Their path mirrors `Melodiy.Features`: `Authentication/Validators/X.cs` → `Unit/Authentication/Validators/XTests.cs`.
- Code reads the time from the injected `TimeProvider` (`timeProvider.UtcNow()`), so a test can swap the clock with `factory.WithTimeProvider(fakeTimeProvider)`.
- Assertions are AwesomeAssertions (`x.Should()...`), globally imported. Check status with AwesomeAssertions.Web (`response.Should().Be200Ok()`, `.Be400BadRequest().And.HaveError("Field", "*")`): on failure it prints the whole response, ProblemDetails included. Compare response models with `BeEquivalentTo`, excluding generated members such as ids and timestamps.

### Test layout

Every test, unit or integration, has three sections, each opened by its comment: `// Arrange`, `// Act`, `// Assert`.

- Arrange builds the inputs. A setup step that can itself fail (registering a user, an earlier request) ends with a precondition assertion on its status, so a broken setup fails at its own line instead of passing the failure on to Act or Assert. The rule is the explanation: a precondition needs no comment of its own.
- Act holds the calls under test: one, or several when the behaviour is their sequence (log out, then refresh with that session's token).
- Assert first reads everything it checks into variables, then asserts in blocks separated by a blank line, one block per subject, in this order: the response (status, headers, cookies), then the body, then anything else.
- Read bodies with `response.ReadBodyAsync<T>()` and `response.ReadProblemAsync()`. They never throw on a wrong or empty body, so the status assertion in the response block still reports the failure.

```csharp
// Assert
var body = await response.ReadBodyAsync<AuthenticationResponse>(ct);

response.Should().Be200Ok();
response.GetRefreshCookie().Should().NotBeNull();

body.Should().NotBeNull();
body.User.Should().BeEquivalentTo(user.Authentication.User);
```
