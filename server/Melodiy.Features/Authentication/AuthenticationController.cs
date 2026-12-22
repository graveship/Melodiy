namespace Melodiy.Features.Authentication;

using Melodiy.Features.Authentication.Contracts.Requests;
using Melodiy.Features.Authentication.Contracts.Responses;
using Melodiy.Features.Authentication.Services;
using Melodiy.Features.Common;
using Melodiy.Features.Common.Exceptions;
using Melodiy.Features.Common.Extensions;
using Melodiy.Features.User.Enums;

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Hosting;

using System;
using System.IdentityModel.Tokens.Jwt;
using System.Net;
using System.Security.Claims;

[Route("api/auth")]
public class AuthenticationController(
    IAuthenticationService authenticationService,
    IHostEnvironment hostEnvironment,
    TimeProvider timeProvider) : BaseController
{
    [AllowAnonymous]
    [HttpPost("login", Name = "Login")]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized, "application/problem+json")]
    public async Task<ActionResult<AuthenticationResponse>> Login(LoginRequest loginRequestModel)
    {
        var response = await authenticationService.ValidateLogin(loginRequestModel, UserAgent);
        SetRefreshToken(response.RefreshToken);

        return new AuthenticationResponse
        {
            User = response.User,
            AccessToken = response.AccessToken
        };
    }

    [AllowAnonymous]
    [HttpPost("register", Name = "Register")]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict, "application/problem+json")]
    public async Task<ActionResult<AuthenticationResponse>> Register(RegisterRequest registerRequestModel)
    {
        var response = await authenticationService.Register(registerRequestModel, UserAgent);
        SetRefreshToken(response.RefreshToken);

        return new AuthenticationResponse
        {
            User = response.User,
            AccessToken = response.AccessToken
        };
    }

    [HttpPost("logout", Name = "Logout")]
    public async Task Logout()
    {
        var userId = GetCurrentUserId();
        var sessionId = GetCurrentSessionId();
        var refreshToken = Request.Cookies["refreshToken"];
        ExpireCookie();

        await authenticationService.ClearSession(userId, sessionId, refreshToken);
    }

    [AllowAnonymous]
    [HttpPost("refresh_token", Name = "RefreshToken")]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized, "application/problem+json")]
    public async Task<ActionResult<AuthenticationResponse>> RefreshToken()
    {
        // TODO: Important RefreshToken should validate UserAgent, IP, etc
        var refreshToken = Request.Cookies["refreshToken"];
        if (string.IsNullOrWhiteSpace(refreshToken))
        {
            throw new ApiException(HttpStatusCode.Unauthorized, "Failed to refresh token.");
        }

        var response = await authenticationService.RefreshToken(refreshToken);
        SetRefreshToken(response.RefreshToken);

        return new AuthenticationResponse
        {
            User = response.User,
            AccessToken = response.AccessToken
        };
    }

    /// <summary>
    /// Gets the session the current access token was issued for (its <c>sid</c> claim).
    /// </summary>
    private Guid GetCurrentSessionId()
    {
        var sid = User.FindFirst(ClaimTypes.Sid)?.Value ?? User.FindFirst(JwtRegisteredClaimNames.Sid)?.Value;
        if (!Guid.TryParse(sid, out var sessionId))
        {
            throw new ApiException(HttpStatusCode.Unauthorized, "Invalid session identifier claim");
        }

        return sessionId;
    }

    private void SetRefreshToken(RefreshTokenResponse token) =>
        Response.Cookies.Append("refreshToken", token.Token, CreateRefreshCookieOptions(token.Expires));

    private void ExpireCookie() =>
        Response.Cookies.Append("refreshToken", string.Empty, CreateRefreshCookieOptions(timeProvider.UtcNow().AddDays(-1)));

    private CookieOptions CreateRefreshCookieOptions(DateTimeOffset expires) => new()
    {
        HttpOnly = true,
        SameSite = SameSiteMode.Strict,
        Path = "/",
        Secure = !hostEnvironment.IsDevelopment() || Request.IsHttps,
        Expires = expires
    };
}
