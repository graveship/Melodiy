namespace Melodiy.Features.Authentication.Services;

using Melodiy.Features.Authentication.Contracts.Models;
using Melodiy.Features.Authentication.Contracts.Requests;

public interface IAuthenticationService
{
    /// <summary>
    /// Validates user login credentials and generates authentication tokens.
    /// </summary>
    Task<AuthenticationModel> ValidateLogin(LoginRequest request, string? userAgent);

    /// <summary>
    /// Registers a new user and generates authentication tokens.
    /// </summary>
    Task<AuthenticationModel> Register(RegisterRequest request, string? userAgent);

    /// <summary>
    /// Refreshes the access token using a valid refresh token.
    /// </summary>
    Task<AuthenticationModel> RefreshToken(string refreshToken);

    /// <summary>
    /// Ends the user's session (logout)
    /// </summary>
    /// <param name="userId">The userId of the authenticated user.</param>
    /// <param name="accessTokenSessionId">The session ID from the access token.</param>
    /// <param name="refreshToken">The refresh token.</param>
    Task ClearSession(int userId, Guid accessTokenSessionId, string? refreshToken);
}