namespace Melodiy.Tests.Unit.Authentication.Validators;

using FluentValidation.TestHelper;

using Melodiy.Features.Authentication.Contracts.Requests;
using Melodiy.Features.Authentication.Validators;
using Melodiy.Tests.Infrastructure;

using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Hosting.Internal;

public sealed class RegisterRequestValidatorTests
{
    private static RegisterRequestValidator CreateValidator(string environmentName) =>
        new(new HostingEnvironment { EnvironmentName = environmentName });

    private static RegisterRequest Request(string? username = null, string? password = null) => new()
    {
        Username = username ?? "validuser1",
        Password = password ?? TestData.StrongPassword
    };

    [Fact]
    public void ValidRequest_HasNoErrors()
    {
        // Arrange
        var validator = CreateValidator(Environments.Production);

        // Act
        var result = validator.TestValidate(Request());

        // Assert
        result.ShouldNotHaveAnyValidationErrors();
    }

    [Theory]
    [InlineData("alllowercase1!", "Password must contain at least one uppercase letter.")]
    [InlineData("NoDigitsHere!", "Password must contain at least one number.")]
    [InlineData("NoSpecial123", "Password must contain at least one special character.")]
    public void Password_MissingRequiredCharacter_HasError(string password, string expectedMessage)
    {
        // Arrange
        var validator = CreateValidator(Environments.Production);

        // Act
        var result = validator.TestValidate(Request(password: password));

        // Assert
        result.ShouldHaveValidationErrorFor(r => r.Password).WithErrorMessage(expectedMessage);
    }

    [Fact]
    public void Password_ShorterThan8Characters_HasError()
    {
        // Arrange
        var validator = CreateValidator(Environments.Production);

        // Act
        var result = validator.TestValidate(Request(password: "Ab1!xyz"));

        // Assert
        result.ShouldHaveValidationErrorFor(r => r.Password).WithErrorCode("MinimumLengthValidator");
    }

    [Fact]
    public void Password_InDevelopment_OnlyNeedsToBeNonEmpty()
    {
        // Arrange
        var validator = CreateValidator(Environments.Development);

        // Act
        var weak = validator.TestValidate(Request(password: "a"));
        var empty = validator.TestValidate(Request(password: ""));

        // Assert
        weak.ShouldNotHaveValidationErrorFor(r => r.Password);
        empty.ShouldHaveValidationErrorFor(r => r.Password);
    }

    [Theory]
    [InlineData("ab")]
    [InlineData("abcdefghijabcdefghijabcdefghij1")] // 31 characters
    public void Username_OutsideLength3To30_HasError(string username)
    {
        // Arrange
        var validator = CreateValidator(Environments.Production);

        // Act
        var result = validator.TestValidate(Request(username: username));

        // Assert
        result.ShouldHaveValidationErrorFor(r => r.Username).WithErrorCode("LengthValidator");
    }

    [Theory]
    [InlineData("bad_name")]
    [InlineData("bad name")]
    [InlineData("bad-name")]
    public void Username_WithNonAlphanumericCharacter_HasError(string username)
    {
        // Arrange
        var validator = CreateValidator(Environments.Production);

        // Act
        var result = validator.TestValidate(Request(username: username));

        // Assert
        result.ShouldHaveValidationErrorFor(r => r.Username)
              .WithErrorMessage("Username can only contain letters and numbers.");
    }
}
