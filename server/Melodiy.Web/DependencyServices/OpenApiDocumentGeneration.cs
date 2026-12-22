namespace Melodiy.Web.DependencyServices;

using System.Reflection;

public static class OpenApiDocumentGeneration
{
    public static bool IsRunning { get; } = Assembly.GetEntryAssembly()?.GetName().Name == "GetDocument.Insider";
}
