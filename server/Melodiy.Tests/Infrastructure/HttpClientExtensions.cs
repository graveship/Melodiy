namespace Melodiy.Tests.Infrastructure;

using Microsoft.AspNetCore.Mvc;
using Microsoft.Net.Http.Headers;

using System.Net.Http.Headers;
using System.Text.Json;

public static class HttpClientExtensions
{
    public const string RefreshCookieName = "refreshToken";

    extension(HttpClient client)
    {
        /// <summary>Sends every later request from this client with the access token.</summary>
        public HttpClient WithBearer(string accessToken)
        {
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
            return client;
        }
    }

    extension(HttpRequestMessage request)
    {
        public HttpRequestMessage WithBearer(string accessToken)
        {
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
            return request;
        }

        /// <summary>Sends the refresh cookie, as the raw value taken from a Set-Cookie header.</summary>
        public HttpRequestMessage WithRefreshCookie(string refreshCookie)
        {
            request.Headers.Add(HeaderNames.Cookie, $"{RefreshCookieName}={refreshCookie}");
            return request;
        }
    }

    extension(HttpResponseMessage response)
    {
        /// <summary>The Set-Cookie header for <paramref name="name"/>, or null if the response doesn't set it.</summary>
        public SetCookieHeaderValue? GetSetCookie(string name)
        {
            if (!response.Headers.TryGetValues(HeaderNames.SetCookie, out var values)) return null;

            return SetCookieHeaderValue.ParseList(values.ToList())
                                       .LastOrDefault(c => c.Name.Equals(name, StringComparison.Ordinal));
        }

        /// <summary>The raw refresh cookie value the response sets, or null.</summary>
        public string? GetRefreshCookie()
        {
            var cookie = response.GetSetCookie(RefreshCookieName);
            return cookie is null || cookie.Value.Length == 0 ? null : cookie.Value.ToString();
        }

        /// <summary>
        /// The JSON body as <typeparamref name="T"/>, or null when it is empty or not a <typeparamref name="T"/>.
        /// It never throws, so a test can read the body at the top of its Assert section and the status assertion
        /// still reports the failure, with the whole response. The body is buffered, so that report can read it again.
        /// </summary>
        public async Task<T?> ReadBodyAsync<T>(CancellationToken cancellationToken = default) where T : class
        {
            var json = await response.Content.ReadAsStringAsync(cancellationToken);
            if (string.IsNullOrWhiteSpace(json)) return null;

            try
            {
                return JsonSerializer.Deserialize<T>(json, JsonSerializerOptions.Web);
            }
            catch (JsonException)
            {
                return null;
            }
        }

        /// <summary>The ProblemDetails body; an empty one when the response has none, so its Title asserts as null.</summary>
        public async Task<ProblemDetails> ReadProblemAsync(CancellationToken cancellationToken = default) =>
            await response.ReadBodyAsync<ProblemDetails>(cancellationToken) ?? new ProblemDetails();
    }
}
