namespace Melodiy.Tests.Integration.Authentication;

using Melodiy.Features.Authentication.Contracts.Requests;
using Melodiy.Features.Authentication.Contracts.Responses;
using Melodiy.Tests.Infrastructure;

using Microsoft.Net.Http.Headers;

using System.Net.Http.Json;

public sealed class RegisterTests(MelodiyApiFactory factory)
{
    [Fact]
    public async Task Register_ReturnsUserAndAccessToken_AndSetsRefreshCookie()
    {
        // Arrange
        var ct = TestContext.Current.CancellationToken;
        var client = factory.CreateApiClient();
        var request = new RegisterRequest { Username = TestData.UniqueUsername(), Password = TestData.StrongPassword };

        // Act
        var response = await client.PostAsJsonAsync("api/auth/register", request, ct);

        // Assert
        var body = await response.ReadBodyAsync<AuthenticationResponse>(ct);
        var cookie = response.GetSetCookie(HttpClientExtensions.RefreshCookieName);

        response.Should().Be200Ok();

        body.Should().NotBeNull();
        body.User.Username.Should().Be(request.Username);
        body.AccessToken.Should().NotBeNullOrWhiteSpace();

        cookie.Should().NotBeNull();
        cookie.Value.Length.Should().BePositive();
        cookie.HttpOnly.Should().BeTrue();
        cookie.Secure.Should().BeTrue();
        cookie.SameSite.Should().Be(SameSiteMode.Strict);
        cookie.Expires.Should().BeAfter(DateTimeOffset.UtcNow);
    }

    [Fact]
    public async Task Register_WithExistingUsernameInAnotherCase_Returns409()
    {
        // Arrange
        var ct = TestContext.Current.CancellationToken;
        var client = factory.CreateApiClient();
        var username = TestData.UniqueUsername();
        var existing = await client.PostAsJsonAsync("api/auth/register",
            new RegisterRequest { Username = username, Password = TestData.StrongPassword }, ct);
        existing.Should().Be200Ok();

        // Act
        // The username column uses the ai_ci collation, so this is the same user.
        var response = await client.PostAsJsonAsync("api/auth/register",
            new RegisterRequest { Username = username.ToUpperInvariant(), Password = TestData.StrongPassword }, ct);

        // Assert
        var problem = await response.ReadProblemAsync(ct);

        response.Should().Be409Conflict();

        problem.Title.Should().Be("Username already exists");
    }
}
