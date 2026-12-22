namespace Melodiy.Web.OpenApi;

using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ApiExplorer;
using Microsoft.AspNetCore.Mvc.ApplicationModels;

/// <summary>
/// Adds a 200 response to every action that declares no 2xx response of its own.
/// ApiExplorer only infers the 200 when an action has no [ProducesResponseType] at all,
/// so declaring an error such as a 401 would otherwise drop the success response from the OpenAPI spec.
/// </summary>
public sealed class DefaultSuccessResponseConvention : IActionModelConvention
{
    public void Apply(ActionModel action)
    {
        var declared = action.Controller.Filters.Concat(action.Filters).OfType<IApiResponseMetadataProvider>();
        if (declared.Any(response => response.StatusCode is >= 200 and < 300)) return;

        action.Filters.Add(new ProducesResponseTypeAttribute(GetBodyType(action.ActionMethod.ReturnType), StatusCodes.Status200OK));
    }

    private static Type GetBodyType(Type returnType)
    {
        if (returnType.IsGenericType && returnType.GetGenericTypeDefinition() is var awaitable &&
            (awaitable == typeof(Task<>) || awaitable == typeof(ValueTask<>)))
        {
            returnType = returnType.GetGenericArguments()[0];
        }

        if (returnType.IsGenericType && returnType.GetGenericTypeDefinition() == typeof(ActionResult<>))
        {
            return returnType.GetGenericArguments()[0];
        }

        return returnType == typeof(Task) || returnType == typeof(ValueTask) || typeof(IActionResult).IsAssignableFrom(returnType)
            ? typeof(void)
            : returnType;
    }
}
