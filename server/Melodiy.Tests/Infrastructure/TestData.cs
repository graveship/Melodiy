namespace Melodiy.Tests.Infrastructure;

public static class TestData
{
    /// <summary>Meets the production password rules: 8+ characters, an uppercase letter, a number and a special character.</summary>
    public const string StrongPassword = "Melodiy-Test-1";

    /// <summary>
    /// A username no other test uses, so tests share one database without resetting it.
    /// Lowercase letters and digits only, 13 characters: within the username rules.
    /// </summary>
    public static string UniqueUsername() => "u" + Guid.NewGuid().ToString("N")[..12];
}
