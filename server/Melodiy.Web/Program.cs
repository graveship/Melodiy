using FluentValidation;

using Melodiy.Features.Authentication.Validators;
using Melodiy.Features.Common.Filters;
using Melodiy.Web.DependencyServices;
using Melodiy.Web.Middleware;
using Melodiy.Web.OpenApi;

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.OpenApi;

using Scalar.AspNetCore;

using SharpGrip.FluentValidation.AutoValidation.Mvc.Extensions;

var builder = WebApplication.CreateBuilder(args);

// Required for open-api spec generation add mocked required secrets to keep the build working.
if (OpenApiDocumentGeneration.IsRunning)
{
    builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?>
    {
        ["Authentication:Secret"] = new string('x', 32)
    });
}

builder.AddServiceDefaults();

// Force validation using FluentValidation
builder.Services.Configure<ApiBehaviorOptions>(options =>
{
    options.SuppressModelStateInvalidFilter = true;
});

builder.Services.AddControllers(options =>
{
    options.Filters.Add<ModelStateValidationFilter>();
    options.Conventions.Add(new DefaultSuccessResponseConvention());
});

// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
// Adds OpenAPI ProblemDetails response to each api endpoint
builder.Services.AddOpenApi(options =>
{
    options.AddOperationTransformer(async (operation, context, ct) =>
    {
        var allowsAnonymous = context.Description.ActionDescriptor.EndpointMetadata.OfType<IAllowAnonymous>().Any();

        var responses = new List<(string Code, string Description)>
        {
            ("400", "Bad Request"),
            ("500", "Internal Server Error")
        };
        if (!allowsAnonymous) responses.Add(("401", "Unauthorized"));

        // One shared components/schemas/ProblemDetails, so Orval generates one model.
        var problemDetails = await context.GetOrCreateSchemaAsync(typeof(ProblemDetails), cancellationToken: ct);
        context.Document?.AddComponent(nameof(ProblemDetails), problemDetails);
        var schema = new OpenApiSchemaReference(nameof(ProblemDetails), context.Document);

        operation.Responses ??= new OpenApiResponses();
        foreach (var (code, description) in responses)
        {
            // TryAdd: an action's own [ProducesResponseType] for the same status wins.
            operation.Responses.TryAdd(code, new OpenApiResponse
            {
                Description = description,
                Content = new Dictionary<string, OpenApiMediaType>
                {
                    ["application/problem+json"] = new() { Schema = schema }
                }
            });
        }
    });
});

builder.Services
       .AddProblemDetails()
       .AddExceptionHandler<GlobalExceptionHandler>()
       .AddAuthorization(options =>
        {
            // Every endpoint requires authentication unless it opts out with [AllowAnonymous].
            options.FallbackPolicy = new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build();
        })
       .AddValidatorsFromAssemblyContaining<LoginRequestValidator>() // Register all request validators
       .AddFluentValidationAutoValidation() 
       .AddMelodiyDbContext(builder.Configuration)
       .AddAuthenticationServices(builder.Configuration)
       .AddUserServices();

var app = builder.Build();
app.UseExceptionHandler();
app.MapDefaultEndpoints();
app.UseStaticFiles();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
    app.MapOpenApi().AllowAnonymous();

    // Could make this available in any environment (depends on Orval setup in the frontend)
    app.MapScalarApiReference().AllowAnonymous();
}

// Custom Middleware

// App Initialisation Checks
app.RegisterMigrations();

// Needs to execute before authentication middleware
app.MapWhen(
    context => !context.Request.Path.StartsWithSegments("/api"),
    spa => spa.UseRouting().UseEndpoints(e => e.MapFallbackToFile("index.html"))
);

app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
