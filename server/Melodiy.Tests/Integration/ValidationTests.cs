namespace Melodiy.Tests.Integration;

using Melodiy.Features.Authentication.Contracts.Requests;
using Melodiy.Tests.Infrastructure;

using System.Net.Http.Json;

/// <summary>
/// Validators register by assembly scan and run before the action, so an invalid request never reaches it.
/// </summary>
public sealed class ValidationTests(MelodiyApiFactory factory)
{
    [Fact]
    public async Task InvalidRequest_Returns400ValidationProblemDetails()
    {
        // Arrange
        var ct = TestContext.Current.CancellationToken;
        var client = factory.CreateApiClient();
        var request = new RegisterRequest { Username = "a!", Password = "weak" };

        // Act
        var response = await client.PostAsJsonAsync("api/auth/register", request, ct);

        // Assert
        response.Should().Be400BadRequest()
                .And.HaveError("Username", "*")
                .And.HaveError("Password", "*");
        response.Content.Headers.ContentType?.MediaType.Should().Be("application/problem+json");
    }
}
