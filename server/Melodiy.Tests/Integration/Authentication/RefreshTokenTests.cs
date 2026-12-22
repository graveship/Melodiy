namespace Melodiy.Tests.Integration.Authentication;

using Melodiy.Features.Authentication.Contracts.Responses;
using Melodiy.Tests.Infrastructure;

using Microsoft.Extensions.Time.Testing;

public sealed class RefreshTokenTests(MelodiyApiFactory factory)
{
    private static HttpRequestMessage RefreshRequest(string? refreshCookie = null)
    {
        var request = new HttpRequestMessage(HttpMethod.Post, "api/auth/refresh_token");
        return refreshCookie is null ? request : request.WithRefreshCookie(refreshCookie);
    }

    [Fact]
    public async Task Refresh_WithValidCookie_ReturnsAccessToken_AndRotatesRefreshToken()
    {
        // Arrange
        var ct = TestContext.Current.CancellationToken;
        var user = await factory.CreateSignedInUserAsync(ct);
        var client = factory.CreateApiClient();

        // Act
        var response = await client.SendAsync(RefreshRequest(user.RefreshCookie), ct);

        // Assert
        var body = await response.ReadBodyAsync<AuthenticationResponse>(ct);

        response.Should().Be200Ok();
        response.GetRefreshCookie().Should().NotBeNull().And.NotBe(user.RefreshCookie);

        body.Should().NotBeNull();
        body.User.Should().BeEquivalentTo(user.Authentication.User);
        body.AccessToken.Should().NotBeNullOrWhiteSpace();
    }

    [Fact]
    public async Task Refresh_WithRotatedRefreshToken_Returns401()
    {
        // Arrange
        var ct = TestContext.Current.CancellationToken;
        var user = await factory.CreateSignedInUserAsync(ct);
        var client = factory.CreateApiClient();
        var rotation = await client.SendAsync(RefreshRequest(user.RefreshCookie), ct);
        rotation.Should().Be200Ok();

        // Act
        // The old token was consumed by the rotation.
        var response = await client.SendAsync(RefreshRequest(user.RefreshCookie), ct);

        // Assert
        response.Should().Be401Unauthorized();
    }

    [Fact]
    public async Task Refresh_WithoutCookie_Returns401()
    {
        // Arrange
        var ct = TestContext.Current.CancellationToken;
        var client = factory.CreateApiClient();

        // Act
        var response = await client.SendAsync(RefreshRequest(), ct);

        // Assert
        var problem = await response.ReadProblemAsync(ct);

        response.Should().Be401Unauthorized();

        problem.Title.Should().Be("Failed to refresh token.");
    }

    [Fact]
    public async Task Refresh_WithUnknownToken_Returns401()
    {
        // Arrange
        var ct = TestContext.Current.CancellationToken;
        var client = factory.CreateApiClient();

        // Act
        var response = await client.SendAsync(RefreshRequest("not-a-real-token"), ct);

        // Assert
        response.Should().Be401Unauthorized();
    }

    [Fact]
    public async Task Refresh_AfterRefreshTokenExpired_Returns401()
    {
        // Arrange
        var ct = TestContext.Current.CancellationToken;
        var time = new FakeTimeProvider(DateTimeOffset.UtcNow);
        await using var app = factory.WithTimeProvider(time);
        var user = await app.CreateSignedInUserAsync(ct);
        time.Advance(TimeSpan.FromDays(8)); // Refresh tokens last 7 days.

        // Act
        var response = await app.CreateApiClient().SendAsync(RefreshRequest(user.RefreshCookie), ct);

        // Assert
        var problem = await response.ReadProblemAsync(ct);

        response.Should().Be401Unauthorized();

        problem.Title.Should().Be("Refresh token has expired");
    }
}
