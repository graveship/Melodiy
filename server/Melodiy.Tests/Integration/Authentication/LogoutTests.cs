namespace Melodiy.Tests.Integration.Authentication;

using Melodiy.Features.Authentication.Contracts.Requests;
using Melodiy.Tests.Infrastructure;

using System.Net.Http.Json;

public sealed class LogoutTests(MelodiyApiFactory factory)
{
    private static HttpRequestMessage RefreshRequest(string refreshCookie) =>
        new HttpRequestMessage(HttpMethod.Post, "api/auth/refresh_token").WithRefreshCookie(refreshCookie);

    private static HttpRequestMessage LogoutRequest(string refreshCookie) =>
        new HttpRequestMessage(HttpMethod.Post, "api/auth/logout").WithRefreshCookie(refreshCookie);

    [Fact]
    public async Task Logout_ExpiresRefreshCookie()
    {
        // Arrange
        var ct = TestContext.Current.CancellationToken;
        var user = await factory.CreateSignedInUserAsync(ct);

        // Act
        var response = await user.Client.SendAsync(LogoutRequest(user.RefreshCookie), ct);

        // Assert
        var cookie = response.GetSetCookie(HttpClientExtensions.RefreshCookieName);

        response.Should().Be200Ok();

        cookie.Should().NotBeNull();
        cookie.Value.Length.Should().Be(0);
        cookie.Expires.Should().BeBefore(DateTimeOffset.UtcNow);
    }

    [Fact]
    public async Task Logout_RevokesTheSessionsRefreshToken()
    {
        // Arrange
        var ct = TestContext.Current.CancellationToken;
        var user = await factory.CreateSignedInUserAsync(ct);

        // Act
        var logout = await user.Client.SendAsync(LogoutRequest(user.RefreshCookie), ct);
        var refresh = await factory.CreateApiClient().SendAsync(RefreshRequest(user.RefreshCookie), ct);

        // Assert
        logout.Should().Be200Ok();
        refresh.Should().Be401Unauthorized();
    }

    [Fact]
    public async Task Logout_KeepsTheUsersOtherSessions()
    {
        // Arrange
        var ct = TestContext.Current.CancellationToken;
        var user = await factory.CreateSignedInUserAsync(ct);
        // A second session for the same user, e.g. another device.
        var login = await factory.CreateApiClient().PostAsJsonAsync("api/auth/login",
            new LoginRequest { Username = user.Username, Password = user.Password }, ct);
        login.Should().Be200Ok();
        var otherSessionCookie = login.GetRefreshCookie()!;

        // Act
        var logout = await user.Client.SendAsync(LogoutRequest(user.RefreshCookie), ct);
        var refresh = await factory.CreateApiClient().SendAsync(RefreshRequest(otherSessionCookie), ct);

        // Assert
        logout.Should().Be200Ok();
        refresh.Should().Be200Ok();
    }
}
