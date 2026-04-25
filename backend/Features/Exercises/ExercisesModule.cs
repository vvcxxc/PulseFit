using System.Text.Json;
using FitFlow.Api.Features.Exercises.Contracts;
using FitFlow.Api.Infrastructure.Contracts;
using FitFlow.Api.Infrastructure.Modules;

namespace FitFlow.Api.Features.Exercises;

public sealed class ExercisesModule : IApiModule
{
    public void RegisterServices(IServiceCollection services, IConfiguration configuration)
    {
        services.AddSingleton<ExercisesRepository>();
    }

    public void MapEndpoints(IEndpointRouteBuilder app)
    {
        app.MapGet("/api/exercises", async (
            string? movementPattern,
            string? difficultyLevel,
            ExercisesRepository repository,
            CancellationToken cancellationToken) =>
        {
            var items = await repository.ListAsync(movementPattern, difficultyLevel, cancellationToken);
            var response = items.Select(x => new ExerciseListItemResponse(
                x.Id,
                x.Name,
                x.Slug,
                x.MovementPattern,
                x.DifficultyLevel,
                JsonSerializer.Deserialize<string[]>(x.RequiredEquipmentJson) ?? [])).ToArray();

            return Results.Json(ApiResponse<ExerciseListItemResponse[]>.Ok(response));
        });

        app.MapGet("/api/exercises/{exerciseId:long}", async (
            long exerciseId,
            ExercisesRepository repository,
            CancellationToken cancellationToken) =>
        {
            var exercise = await repository.GetByIdAsync(exerciseId, cancellationToken);
            if (exercise is null)
            {
                return ApiErrorResponses.NotFound("exercise not found");
            }

            return Results.Json(ApiResponse<ExerciseDetailResponse>.Ok(
                new ExerciseDetailResponse(
                    exercise.Id,
                    exercise.Name,
                    exercise.Slug,
                    exercise.MovementPattern,
                    exercise.DifficultyLevel,
                    exercise.InstructionSummary ?? string.Empty)));
        });

        app.MapGet("/api/exercises/{exerciseId:long}/substitutions", async (
            long exerciseId,
            ExercisesRepository repository,
            CancellationToken cancellationToken) =>
        {
            var items = await repository.GetSubstitutionsAsync(exerciseId, cancellationToken);
            var response = items.Select(x => new ExerciseSubstitutionResponse(
                x.ExerciseId,
                x.Name,
                x.Reason,
                x.Priority)).ToArray();

            return Results.Json(ApiResponse<ExerciseSubstitutionResponse[]>.Ok(response));
        });
    }
}
