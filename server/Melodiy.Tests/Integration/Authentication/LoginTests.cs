namespace Melodiy.Tests.Integration.Authentication;

using Melodiy.Features.Authentication.Contracts.Requests;
using Melodiy.Features.Authentication.Contracts.Responses;
using Melodiy.Tests.Infrastructure;

using System.Net.Http.Json;

public sealed class LoginTests(MelodiyApiFactory factory)
{
    [Fact]
    public async Task Login_WithCorrectPassword_ReturnsAccessToken_AndSetsRefreshCookie()
    {
        // Arrange
        var ct = TestContext.Current.CancellationToken;
        var user = await factory.CreateSignedInUserAsync(ct);
        var client = factory.CreateApiClient();

        // Act
        var response = await client.PostAsJsonAsync("api/auth/login",
            new LoginRequest { Username = user.Username, Password = user.Password }, ct);

        // Assert
        var body = await response.ReadBodyAsync<AuthenticationResponse>(ct);

        response.Should().Be200Ok();
        response.GetRefreshCookie().Should().NotBeNull();

        body.Should().NotBeNull();
        body.User.Should().BeEquivalentTo(user.Authentication.User);
        body.AccessToken.Should().NotBeNullOrWhiteSpace();
    }

    [Fact]
    public async Task Login_WithUsernameInAnotherCase_Succeeds()
    {
        // Arrange
        var ct = TestContext.Current.CancellationToken;
        var user = await factory.CreateSignedInUserAsync(ct);
        var client = factory.CreateApiClient();

        // Act
        var response = await client.PostAsJsonAsync("api/auth/login",
            new LoginRequest { Username = user.Username.ToUpperInvariant(), Password = user.Password }, ct);

        // Assert
        response.Should().Be200Ok();
    }

    [Fact]
    public async Task Login_WithWrongPassword_Returns401()
    {
        // Arrange
        var ct = TestContext.Current.CancellationToken;
        var user = await factory.CreateSignedInUserAsync(ct);
        var client = factory.CreateApiClient();

        // Act
        var response = await client.PostAsJsonAsync("api/auth/login",
            new LoginRequest { Username = user.Username, Password = user.Password + "x" }, ct);

        // Assert
        var problem = await response.ReadProblemAsync(ct);

        response.Should().Be401Unauthorized();
        response.GetRefreshCookie().Should().BeNull();

        problem.Title.Should().Be("Invalid username or password");
    }

    [Fact]
    public async Task Login_WithUnknownUsername_Returns401()
    {
        // Arrange
        var ct = TestContext.Current.CancellationToken;
        var client = factory.CreateApiClient();

        // Act
        var response = await client.PostAsJsonAsync("api/auth/login",
            new LoginRequest { Username = TestData.UniqueUsername(), Password = TestData.StrongPassword }, ct);

        // Assert
        var problem = await response.ReadProblemAsync(ct);

        response.Should().Be401Unauthorized();

        problem.Title.Should().Be("Invalid username or password");
    }
}
