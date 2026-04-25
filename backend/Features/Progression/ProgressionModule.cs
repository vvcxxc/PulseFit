using System.Security.Claims;
using FitFlow.Api.Features.Progression.Contracts;
using FitFlow.Api.Infrastructure.Auth;
using FitFlow.Api.Infrastructure.Contracts;
using FitFlow.Api.Infrastructure.Modules;
using Microsoft.AspNetCore.Authorization;

namespace FitFlow.Api.Features.Progression;

public sealed class ProgressionModule : IApiModule
{
    public void RegisterServices(IServiceCollection services, IConfiguration configuration)
    {
        services.AddSingleton<ProgressionRepository>();
        services.AddSingleton<ProgressionService>();
    }

    public void MapEndpoints(IEndpointRouteBuilder app)
    {
        app.MapGet("/api/progression/{exerciseId:long}", [Authorize] async (
            ClaimsPrincipal user,
            long exerciseId,
            ProgressionService progressionService,
            CancellationToken cancellationToken) =>
        {
            var userId = user.GetCurrentUserId();
            if (userId <= 0)
            {
                return ApiErrorResponses.Unauthorized();
            }

            var state = await progressionService.GetStateAsync(userId, exerciseId, cancellationToken);
            if (state is null)
            {
                return ApiErrorResponses.NotFound("progression not found");
            }

            return Results.Json(ApiResponse<ProgressionResponse>.Ok(new ProgressionResponse(
                state.ExerciseId,
                state.ExerciseName,
                state.CurrentWeightKg,
                state.CurrentRepMin,
                state.CurrentRepMax,
                state.LastSuccessCount,
                state.LastFailureCount,
                state.NextAction,
                state.NextWeightKg,
                state.NextRepTarget,
                state.LastCompletedAt)));
        });
    }
}
