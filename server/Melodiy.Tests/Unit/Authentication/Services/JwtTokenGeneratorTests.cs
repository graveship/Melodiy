namespace Melodiy.Tests.Unit.Authentication.Services;

using Melodiy.Features.Authentication.Options;
using Melodiy.Features.Authentication.Services;

using Microsoft.Extensions.Options;
using Microsoft.Extensions.Time.Testing;

using System.IdentityModel.Tokens.Jwt;

public sealed class JwtTokenGeneratorTests
{
    // Whole seconds: a JWT's exp claim has second precision.
    private static readonly DateTimeOffset Now = new(2026, 6, 1, 12, 0, 0, TimeSpan.Zero);

    private readonly JwtTokenGenerator _generator = new(
        new FakeTimeProvider(Now),
        Options.Create(new AuthenticationSettings { Secret = new string('s', 32) }));

    [Fact]
    public void AccessToken_ExpiresAfterConfiguredMinutes()
    {
        // Arrange
        var sessionId = Guid.NewGuid();

        // Act
        var jwt = _generator.GenerateAccessToken(42, "alice", sessionId);

        // Assert
        var token = Read(jwt);

        token.ValidTo.Should().Be(Now.AddMinutes(AuthenticationSettings.ExpiryMinutesJwt).UtcDateTime);
    }

    [Fact]
    public void AccessToken_HasIssuerAudienceAndUserClaims()
    {
        // Arrange
        var sessionId = Guid.NewGuid();

        // Act
        var jwt = _generator.GenerateAccessToken(42, "alice", sessionId);

        // Assert
        var token = Read(jwt);

        token.Issuer.Should().Be(AuthenticationSettings.Issuer);
        token.Audiences.Should().Contain(AuthenticationSettings.Audience);

        token.Subject.Should().Be("42");
        Claim(token, JwtRegisteredClaimNames.Name).Should().Be("alice");
        Claim(token, JwtRegisteredClaimNames.Sid).Should().Be(sessionId.ToString());
        Claim(token, JwtRegisteredClaimNames.Jti).Should().NotBeNullOrEmpty();
    }

    [Fact]
    public void RefreshToken_ExpiresAfterConfiguredDays()
    {
        // Arrange
        var expectedExpiry = Now.AddDays(AuthenticationSettings.ExpiryDaysRefresh);

        // Act
        var refreshToken = _generator.GenerateRefreshToken();

        // Assert
        refreshToken.Expires.Should().Be(expectedExpiry);
    }

    [Fact]
    public void RefreshToken_Is64RandomBytes_AndUniqueEachTime()
    {
        // Arrange
        const int expectedBytes = 64;

        // Act
        var first = _generator.GenerateRefreshToken();
        var second = _generator.GenerateRefreshToken();

        // Assert
        Convert.FromBase64String(first.Token).Should().HaveCount(expectedBytes);
        first.Token.Should().NotBe(second.Token);
    }

    private static JwtSecurityToken Read(string jwt) => new JwtSecurityTokenHandler().ReadJwtToken(jwt);

    private static string? Claim(JwtSecurityToken token, string type) =>
        token.Claims.FirstOrDefault(c => c.Type == type)?.Value;
}
