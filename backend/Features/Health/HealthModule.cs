using FitFlow.Api.Features.Health.Contracts;
using FitFlow.Api.Infrastructure.Contracts;
using FitFlow.Api.Infrastructure.Modules;

namespace FitFlow.Api.Features.Health;

public sealed class HealthModule : IApiModule
{
    public void RegisterServices(IServiceCollection services, IConfiguration configuration)
    {
    }

    public void MapEndpoints(IEndpointRouteBuilder app)
    {
        app.MapGet("/health", (IConfiguration configuration) =>
        {
            var response = new HealthResponse(
                "ok",
                configuration["FitFlow:ApplicationName"] ?? "PulseFit.Api",
                DateTimeOffset.UtcNow);

            return Results.Json(ApiResponse<HealthResponse>.Ok(response));
        })
        .WithName("GetHealth")
        .WithTags("Health");
    }
}
