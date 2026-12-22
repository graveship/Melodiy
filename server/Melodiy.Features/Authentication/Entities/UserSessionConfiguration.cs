namespace Melodiy.Features.Authentication.Entities;

using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

public class UserSessionConfiguration : IEntityTypeConfiguration<UserSession>
{
    public void Configure(EntityTypeBuilder<UserSession> builder)
    {
        // User -> UserSessions (1:Many)
        builder.HasOne(s => s.User)
               .WithMany()
               .HasForeignKey(s => s.UserId)
               .OnDelete(DeleteBehavior.Cascade);

        // UserSession -> RefreshTokens (1:Many)
        builder.HasMany(s => s.RefreshTokens)
               .WithOne(rt => rt.Session)
               .HasForeignKey(rt => rt.SessionId)
               .OnDelete(DeleteBehavior.Cascade);
    }
}
