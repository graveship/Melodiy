namespace Melodiy.Features.Authentication.Entities;

using Melodiy.Features.Common.Data.Entities;
using Melodiy.Features.User.Entities;

using Microsoft.EntityFrameworkCore;

using System;

/// <summary>
/// A session is classed as one sign-in device (browser, app, mobile) a user can keep rotating refresh and access tokens
/// while the session is still active.
/// </summary>
[Index(nameof(UserId))]
public class UserSession : BaseEntity
{
    public Guid Id { get; init; }

    public int UserId { get; init; }

    public UserEntity User { get; set; } = null!;

    public ICollection<RefreshToken> RefreshTokens { get; set; } = [];
}
