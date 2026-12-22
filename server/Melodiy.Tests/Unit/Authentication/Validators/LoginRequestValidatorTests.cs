namespace Melodiy.Tests.Unit.Authentication.Validators;

using FluentValidation.TestHelper;

using Melodiy.Features.Authentication.Contracts.Requests;
using Melodiy.Features.Authentication.Validators;

public sealed class LoginRequestValidatorTests
{
    private readonly LoginRequestValidator _validator = new();

    [Fact]
    public void ValidRequest_HasNoErrors()
    {
        // Arrange
        var request = new LoginRequest { Username = "validuser1", Password = "anything" };

        // Act
        var result = _validator.TestValidate(request);

        // Assert
        result.ShouldNotHaveAnyValidationErrors();
    }

    [Fact]
    public void Password_IsNotCheckedForStrength()
    {
        // Arrange
        // The strength rules apply on register only.
        var request = new LoginRequest { Username = "validuser1", Password = "weak" };

        // Act
        var result = _validator.TestValidate(request);

        // Assert
        result.ShouldNotHaveValidationErrorFor(r => r.Password);
    }

    [Fact]
    public void Password_Empty_HasError()
    {
        // Arrange
        var request = new LoginRequest { Username = "validuser1", Password = "" };

        // Act
        var result = _validator.TestValidate(request);

        // Assert
        result.ShouldHaveValidationErrorFor(r => r.Password);
    }

    [Theory]
    [InlineData("")]
    [InlineData("ab")]
    [InlineData("abcdefghijabcdefghijabcdefghij1")] // 31 characters
    public void Username_EmptyOrOutsideLength3To30_HasError(string username)
    {
        // Arrange
        var request = new LoginRequest { Username = username, Password = "anything" };

        // Act
        var result = _validator.TestValidate(request);

        // Assert
        result.ShouldHaveValidationErrorFor(r => r.Username);
    }
}
