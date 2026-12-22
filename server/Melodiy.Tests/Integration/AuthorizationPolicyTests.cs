namespace Melodiy.Tests.Integration;

using Melodiy.Tests.Infrastructure;

/// <summary>
/// The fallback policy in Program.cs makes every endpoint require a signed-in user unless it is [AllowAnonymous].
/// Logout is such an endpoint: it declares no authorization attribute of its own.
/// </summary>
public sealed class AuthorizationPolicyTests(MelodiyApiFactory factory)
{
    private const string EndpointWithoutAllowAnonymous = "api/auth/logout";

    [Fact]
    public async Task EndpointWithoutAllowAnonymous_WhenSignedOut_Returns401Challenge()
    {
        // Arrange
        var ct = TestContext.Current.CancellationToken;
        var client = factory.CreateApiClient();

        // Act
        var response = await client.PostAsync(EndpointWithoutAllowAnonymous, content: null, ct);

        // Assert
        var challenges = response.Headers.WwwAuthenticate.Select(header => header.ToString());

        response.Should().Be401Unauthorized();
        challenges.Should().ContainSingle().Which.Should().Be("Bearer");
    }

    [Fact]
    public async Task EndpointWithoutAllowAnonymous_WithInvalidAccessToken_Returns401Challenge()
    {
        // Arrange
        var ct = TestContext.Current.CancellationToken;
        var client = factory.CreateApiClient().WithBearer("not-a-jwt");

        // Act
        var response = await client.PostAsync(EndpointWithoutAllowAnonymous, content: null, ct);

        // Assert
        var challenges = response.Headers.WwwAuthenticate.Select(header => header.ToString());

        response.Should().Be401Unauthorized();
        challenges.Should().ContainSingle().Which.Should().Be("Bearer error=\"invalid_token\"");
    }
}
