namespace Melodiy.Tests.Infrastructure;

using Melodiy.Features.Authentication.Contracts.Requests;
using Melodiy.Features.Authentication.Contracts.Responses;

using Microsoft.AspNetCore.Mvc.Testing;

using System.Net.Http.Json;

/// <summary>A freshly registered user.</summary>
/// <param name="Client">Sends the user's access token on every request.</param>
/// <param name="RefreshCookie">The raw refresh cookie value from registration.</param>
public sealed record SignedInUser(
    HttpClient Client,
    string Username,
    string Password,
    AuthenticationResponse Authentication,
    string RefreshCookie);

public static class SignedInUserExtensions
{
    extension(WebApplicationFactory<Program> factory)
    {
        /// <summary>Registers a new user with a unique username and returns a client signed in as them.</summary>
        public async Task<SignedInUser> CreateSignedInUserAsync(CancellationToken cancellationToken = default)
        {
            var client = factory.CreateApiClient();
            var request = new RegisterRequest { Username = TestData.UniqueUsername(), Password = TestData.StrongPassword };

            var response = await client.PostAsJsonAsync("api/auth/register", request, cancellationToken);
            response.EnsureSuccessStatusCode();

            var authentication = await response.Content.ReadFromJsonAsync<AuthenticationResponse>(cancellationToken)
                                 ?? throw new InvalidOperationException("Register returned no body.");
            var refreshCookie = response.GetRefreshCookie()
                                ?? throw new InvalidOperationException("Register set no refresh cookie.");

            client.WithBearer(authentication.AccessToken);
            return new SignedInUser(client, request.Username, request.Password, authentication, refreshCookie);
        }
    }
}
