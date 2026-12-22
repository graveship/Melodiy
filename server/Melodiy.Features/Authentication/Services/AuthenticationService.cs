namespace Melodiy.Features.Authentication.Services;

using BCrypt.Net;

using Melodiy.Features.Authentication.Contracts.Models;
using Melodiy.Features.Authentication.Contracts.Requests;
using Melodiy.Features.Authentication.Contracts.Responses;
using Melodiy.Features.Authentication.Entities;
using Melodiy.Features.Common.Data;
using Melodiy.Features.Common.Exceptions;
using Melodiy.Features.Common.Extensions;
using Melodiy.Features.User.Enums;
using Melodiy.Features.User.Mappers;
using Melodiy.Features.User.Services;

using Microsoft.EntityFrameworkCore;

using System;
using System.Net;
using System.Security.Cryptography;
using System.Text;

public sealed class AuthenticationService(
    MelodiyDbContext dbContext,
    IUserService userService,
    IJwtTokenGenerator jwtTokenGenerator,
    TimeProvider timeProvider) : IAuthenticationService
{
    public async Task<AuthenticationModel> ValidateLogin(LoginRequest request, string? userAgent)
    {
        var user = await dbContext.Users
            .Include(u => u.AuthenticationDetails)
            .FirstOrDefaultAsync(u => u.Username == request.Username);

        if (user == null || !BCrypt.Verify(request.Password, user.AuthenticationDetails.PasswordHash))
        {
            throw new ApiException(HttpStatusCode.Unauthorized, "Invalid username or password");
        }

        var sessionId = CreateSession(user.Id);
        var accessToken = jwtTokenGenerator.GenerateAccessToken(user.Id, user.Username, sessionId);
        var refreshToken = await CreateRefreshToken(user.Id, sessionId, userAgent);

        return new AuthenticationModel
        {
            User = UserMapper.ToUserResponse(user),
            AccessToken = accessToken,
            RefreshToken = refreshToken
        };
    }

    public async Task<AuthenticationModel> Register(RegisterRequest request, string? userAgent)
    {
        if (await dbContext.Users.FirstOrDefaultAsync(u => u.Username == request.Username) != null)
        {
            throw new ApiException(HttpStatusCode.Conflict, "Username already exists");
        }

        await using var transaction = await dbContext.Database.BeginTransactionAsync();

        // Create user
        var user = await userService.CreateUser(request.Username, request.Password, UserRole.Default);

        var sessionId = CreateSession(user.Id);
        var accessToken = jwtTokenGenerator.GenerateAccessToken(user.Id, user.Username, sessionId);
        var refreshToken = await CreateRefreshToken(user.Id, sessionId, userAgent);
        await transaction.CommitAsync();

        return new AuthenticationModel
        {
            User = UserMapper.ToUserResponse(user),
            AccessToken = accessToken,
            RefreshToken = refreshToken
        };
    }

    public async Task<AuthenticationModel> RefreshToken(string refreshToken)
    {
        if (string.IsNullOrWhiteSpace(refreshToken))
        {
            throw new ApiException(HttpStatusCode.Unauthorized, "Refresh token is required");
        }

        var token = await dbContext.RefreshTokens
            .Include(rt => rt.User)
            .FirstOrDefaultAsync(rt => rt.Token == ComputeRefreshTokenHash(refreshToken));
        if (token == null)
        {
            throw new ApiException(HttpStatusCode.Unauthorized, "Invalid refresh token");
        }

        if (token.Expires < timeProvider.UtcNow())
        {
            // Remove expired token
            dbContext.RefreshTokens.Remove(token);
            await dbContext.SaveChangesAsync();
            throw new ApiException(HttpStatusCode.Unauthorized, "Refresh token has expired");
        }

        await using var transaction = await dbContext.Database.BeginTransactionAsync();
        var affected = await dbContext.RefreshTokens
                                      .Where(rt => rt.Id == token.Id)
                                      .ExecuteDeleteAsync();

        if (affected == 0)
        {
            throw new ApiException(HttpStatusCode.Unauthorized, "Invalid refresh token");
        }

        var accessToken = jwtTokenGenerator.GenerateAccessToken(token.User.Id, token.User.Username, token.SessionId);
        var newRefreshToken = await CreateRefreshToken(token.User.Id, token.SessionId, token.UserAgent);

        await dbContext.SaveChangesAsync();
        await transaction.CommitAsync();

        return new AuthenticationModel
        {
            User = UserMapper.ToUserResponse(token.User),
            AccessToken = accessToken,
            RefreshToken = newRefreshToken
        };
    }

    private Guid CreateSession(int userId)
    {
        var session = new UserSession { Id = Guid.CreateVersion7(), UserId = userId };
        dbContext.UserSessions.Add(session);
        return session.Id;
    }

    public async Task ClearSession(int userId, Guid accessTokenSessionId, string? refreshToken)
    {
        var sessionIds = new List<Guid> { accessTokenSessionId };

        // The access token and refresh token can potentially (rare) be out of sync from each other, we need to check the refresh token's session too.
        if (!string.IsNullOrWhiteSpace(refreshToken))
        {
            var hash = ComputeRefreshTokenHash(refreshToken);
            var cookieSessionId = await dbContext.RefreshTokens
                                                 .Where(rt => rt.Token == hash && rt.UserId == userId)
                                                 .Select(rt => (Guid?)rt.SessionId)
                                                 .FirstOrDefaultAsync();

            if (cookieSessionId is { } id) sessionIds.Add(id);
        }

        // Cascading delete on UserSessions alone can cause a deadlock between Refreshing and Clearing
        // Manually deleting all RefreshTokens related to the session gives us a fallback in case the UserSession has a lock on it.
        await dbContext.RefreshTokens
                       .Where(rt => rt.UserId == userId && sessionIds.Contains(rt.SessionId))
                       .ExecuteDeleteAsync();

        await dbContext.UserSessions
                       .Where(s => s.UserId == userId && sessionIds.Contains(s.Id))
                       .ExecuteDeleteAsync();
    }

    private static string ComputeRefreshTokenHash(string token)
    {
        var hashBytes = SHA256.HashData(Encoding.UTF8.GetBytes(token));
        return Convert.ToHexString(hashBytes).ToLowerInvariant();
    }

    private async Task<RefreshTokenResponse> CreateRefreshToken(int userId, Guid sessionId, string? userAgent)
    {
        //TODO: Should we verify previously created refresh tokens and prune any old ones?
        var tokenDetails = jwtTokenGenerator.GenerateRefreshToken();

        await dbContext.RefreshTokens.AddAsync(new RefreshToken
        {
            Token = ComputeRefreshTokenHash(tokenDetails.Token),
            Expires = tokenDetails.Expires,
            UserId = userId,
            SessionId = sessionId,
            UserAgent = userAgent
        });
        await dbContext.SaveChangesAsync();

        return new RefreshTokenResponse
        {
            Token = tokenDetails.Token,
            Expires = tokenDetails.Expires
        };
    }
}