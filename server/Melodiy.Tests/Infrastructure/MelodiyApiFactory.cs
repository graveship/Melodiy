namespace Melodiy.Tests.Infrastructure;

using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

using Testcontainers.PostgreSql;

/// <summary>
/// Runs the real Melodiy.Web app in memory against a real Postgres started by Testcontainers (needs Docker).
/// Program.cs runs unchanged, so migrations, the fallback auth policy, validation and the exception handler are all real.
/// </summary>
public sealed class MelodiyApiFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    public const string Environment = "Testing";

    private const string TestSecret = "melodiy-integration-tests-secret-0123456789-abcdefghijklmnop";

    // Debian-based image: it ships ICU, which the ai_ci collation needs.
    private readonly PostgreSqlContainer _postgres = new PostgreSqlBuilder("postgres:17").Build();

    public async ValueTask InitializeAsync()
    {
        await _postgres.StartAsync();

        // Start the app (and run its migrations) once, before any test. Otherwise, parallel test classes
        // each start the host on first use, and their concurrent Database.Migrate() calls collide.
        StartServer();
    }

    public override async ValueTask DisposeAsync()
    {
        await base.DisposeAsync();
        await _postgres.DisposeAsync();
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        // Not Development: the production password rules apply and there is no HTTPS redirect.
        builder.UseEnvironment(Environment);

        // Program.cs reads these while registering services, before ConfigureAppConfiguration would apply.
        // UseSetting values are visible to WebApplication.CreateBuilder.
        builder.UseSetting("ConnectionStrings:melodiydb", _postgres.GetConnectionString());
        builder.UseSetting("Authentication:Secret", TestSecret);

        // Keep the test output readable: no per-query EF logging. Read when the host builds, so this is in time.
        builder.ConfigureAppConfiguration(config => config.AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["Logging:LogLevel:Default"] = "Warning"
        }));
    }

    /// <summary>
    /// A copy of this app whose <see cref="TimeProvider"/> is replaced, e.g. with a FakeTimeProvider.
    /// It shares the same database. Dispose it at the end of the test.
    /// </summary>
    public WebApplicationFactory<Program> WithTimeProvider(TimeProvider timeProvider) =>
        WithWebHostBuilder(builder => builder.ConfigureTestServices(services => services.AddSingleton(timeProvider)));
}

public static class WebApplicationFactoryExtensions
{
    extension(WebApplicationFactory<Program> factory)
    {
        /// <summary>
        /// An HttpClient for the in-memory app. It uses https because the refresh cookie is Secure outside Development,
        /// and it keeps no cookies: tests send the refresh cookie themselves, so they can replay an old one.
        /// </summary>
        public HttpClient CreateApiClient() => factory.CreateClient(new WebApplicationFactoryClientOptions
        {
            BaseAddress = new Uri("https://localhost"),
            HandleCookies = false,
            AllowAutoRedirect = false
        });
    }
}
