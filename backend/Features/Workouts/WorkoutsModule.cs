using System.Security.Claims;
using System.Text.Json;
using FitFlow.Api.Features.Progression;
using FitFlow.Api.Features.Workouts.Contracts;
using FitFlow.Api.Infrastructure.Auth;
using FitFlow.Api.Infrastructure.Contracts;
using FitFlow.Api.Infrastructure.Modules;
using Microsoft.AspNetCore.Authorization;

namespace FitFlow.Api.Features.Workouts;

public sealed class WorkoutsModule : IApiModule
{
    public void RegisterServices(IServiceCollection services, IConfiguration configuration)
    {
        services.AddSingleton<WorkoutsRepository>();
        services.AddSingleton<WorkoutPlannerService>();
    }

    public void MapEndpoints(IEndpointRouteBuilder app)
    {
        app.MapGet("/api/workouts/{sessionId:long}", [Authorize] async (
            ClaimsPrincipal user,
            long sessionId,
            WorkoutsRepository repository,
            CancellationToken cancellationToken) =>
        {
            var userId = user.GetCurrentUserId();
            if (userId <= 0)
            {
                return ApiErrorResponses.Unauthorized();
            }

            var session = await repository.GetByIdAsync(userId, sessionId, cancellationToken);
            if (session is null)
            {
                return ApiErrorResponses.NotFound("workout not found");
            }

            var response = await BuildWorkoutResponseAsync(session, repository, cancellationToken);

            return Results.Json(ApiResponse<WorkoutTodayResponse>.Ok(response));
        });

        app.MapPost("/api/workouts/{sessionId:long}/start", [Authorize] async (
            ClaimsPrincipal user,
            long sessionId,
            WorkoutsRepository repository,
            CancellationToken cancellationToken) =>
        {
            var userId = user.GetCurrentUserId();
            if (!await repository.SessionBelongsToUserAsync(userId, sessionId, cancellationToken))
            {
                return ApiErrorResponses.NotFound("workout not found");
            }

            await repository.StartSessionAsync(userId, sessionId, cancellationToken);
            return Results.Json(ApiResponse<StartWorkoutResponse>.Ok(new StartWorkoutResponse(sessionId, "in_progress")));
        });

        app.MapGet("/api/workouts/history", [Authorize] async (
            ClaimsPrincipal user,
            int? limit,
            int? offset,
            WorkoutsRepository repository,
            CancellationToken cancellationToken) =>
        {
            var userId = user.GetCurrentUserId();
            if (userId <= 0)
            {
                return ApiErrorResponses.Unauthorized();
            }

            var items = await repository.GetHistoryAsync(userId, limit ?? 20, offset ?? 0, cancellationToken);
            var response = items.Select(x => new WorkoutHistoryItemResponse(
                x.SessionId,
                x.SessionDate.ToString("yyyy-MM-dd"),
                x.PrimaryGoal,
                x.Status,
                x.PlannedDurationMinutes,
                x.ActualDurationMinutes,
                x.ExerciseCount)).ToArray();

            return Results.Json(ApiResponse<WorkoutHistoryItemResponse[]>.Ok(response));
        });

        app.MapGet("/api/workouts/today", [Authorize] async (
            ClaimsPrincipal user,
            WorkoutsRepository repository,
            CancellationToken cancellationToken) =>
        {
            var userId = user.GetCurrentUserId();
            if (userId <= 0)
            {
                return ApiErrorResponses.Unauthorized();
            }

            var session = await repository.GetLatestTodayAsync(userId, DateOnly.FromDateTime(DateTime.Today), cancellationToken);
            if (session is null)
            {
                return ApiErrorResponses.NotFound("today workout not found");
            }

            var response = await BuildWorkoutResponseAsync(session, repository, cancellationToken);

            return Results.Json(ApiResponse<WorkoutTodayResponse>.Ok(response));
        });

        app.MapPost("/api/workouts/generate", [Authorize] async (
            ClaimsPrincipal user,
            GenerateWorkoutRequest request,
            WorkoutPlannerService plannerService,
            WorkoutsRepository repository,
            CancellationToken cancellationToken) =>
        {
            var userId = user.GetCurrentUserId();
            if (userId <= 0)
            {
                return ApiErrorResponses.Unauthorized();
            }

            long sessionId;
            try
            {
                sessionId = await plannerService.GenerateTodayAsync(userId, request.FatigueMode ?? "normal", request.ForceRegenerate, cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                return ApiErrorResponses.BadRequest(ex.Message);
            }

            var session = await repository.GetLatestTodayAsync(userId, DateOnly.FromDateTime(DateTime.Today), cancellationToken)
                ?? new WorkoutSessionRecord
                {
                    SessionId = sessionId,
                    Status = "planned",
                    PrimaryGoal = "maintenance",
                    SessionOrder = "strength_first",
                    PlannedDurationMinutes = 45
                };
            var response = await BuildWorkoutResponseAsync(session, repository, cancellationToken);

            return Results.Json(ApiResponse<WorkoutTodayResponse>.Ok(response));
        });

        app.MapPost("/api/workouts/{sessionId:long}/sets", [Authorize] async (
            ClaimsPrincipal user,
            long sessionId,
            WorkoutSetRecordRequest request,
            WorkoutsRepository repository,
            CancellationToken cancellationToken) =>
        {
            var userId = user.GetCurrentUserId();
            if (!await repository.SessionBelongsToUserAsync(userId, sessionId, cancellationToken))
            {
                return ApiErrorResponses.NotFound("workout not found");
            }

            await repository.AddSetAsync(sessionId, request, cancellationToken);
            return Results.Json(ApiResponse<object>.Ok(new { saved = true }));
        });

        app.MapPost("/api/workouts/{sessionId:long}/skip-exercise", [Authorize] async (
            ClaimsPrincipal user,
            long sessionId,
            SkipExerciseRequest request,
            WorkoutsRepository repository,
            CancellationToken cancellationToken) =>
        {
            var userId = user.GetCurrentUserId();
            if (!await repository.SessionBelongsToUserAsync(userId, sessionId, cancellationToken))
            {
                return ApiErrorResponses.NotFound("workout not found");
            }

            await repository.MarkExerciseSkippedAsync(sessionId, request, cancellationToken);

            return Results.Json(ApiResponse<object>.Ok(new
            {
                saved = true,
                request.WorkoutExerciseId,
                request.Reason
            }));
        });

        app.MapPost("/api/workouts/{sessionId:long}/replace-exercise", [Authorize] async (
            ClaimsPrincipal user,
            long sessionId,
            ReplaceExerciseRequest request,
            WorkoutsRepository repository,
            CancellationToken cancellationToken) =>
        {
            var userId = user.GetCurrentUserId();
            if (!await repository.SessionBelongsToUserAsync(userId, sessionId, cancellationToken))
            {
                return ApiErrorResponses.NotFound("workout not found");
            }

            await repository.ReplaceExerciseAsync(sessionId, request, cancellationToken);
            return Results.Json(ApiResponse<object>.Ok(new { saved = true }));
        });

        app.MapPost("/api/workouts/{sessionId:long}/cardio", [Authorize] async (
            ClaimsPrincipal user,
            long sessionId,
            CardioRecordRequest request,
            WorkoutsRepository repository,
            CancellationToken cancellationToken) =>
        {
            var userId = user.GetCurrentUserId();
            if (!await repository.SessionBelongsToUserAsync(userId, sessionId, cancellationToken))
            {
                return ApiErrorResponses.NotFound("workout not found");
            }

            await repository.UpsertCardioAsync(sessionId, request, cancellationToken);
            return Results.Json(ApiResponse<object>.Ok(new { saved = true }));
        });

        app.MapPost("/api/workouts/{sessionId:long}/complete", [Authorize] async (
            ClaimsPrincipal user,
            long sessionId,
            CompleteWorkoutRequest request,
            WorkoutsRepository repository,
            ProgressionService progressionService,
            CancellationToken cancellationToken) =>
        {
            var userId = user.GetCurrentUserId();
            if (!await repository.SessionBelongsToUserAsync(userId, sessionId, cancellationToken))
            {
                return ApiErrorResponses.NotFound("workout not found");
            }

            await repository.CompleteSessionAsync(userId, sessionId, request.ActualDurationMinutes, cancellationToken);
            var progressionUpdates = await progressionService.RefreshSessionAsync(userId, sessionId, cancellationToken);

            return Results.Json(ApiResponse<CompleteWorkoutResponse>.Ok(new CompleteWorkoutResponse(
                true,
                "completed",
                progressionUpdates.Select(x => new ProgressionUpdateResponse(
                    x.ExerciseId,
                    x.ExerciseName,
                    x.NextAction,
                    x.NextWeightKg,
                    x.NextRepTarget)).ToArray())));
        });
    }

    private static async Task<WorkoutTodayResponse> BuildWorkoutResponseAsync(
        WorkoutSessionRecord session,
        WorkoutsRepository repository,
        CancellationToken cancellationToken)
    {
        var exercisesTask = repository.GetExercisesAsync(session.SessionId, cancellationToken);
        var warmupTask = repository.GetWarmupAsync(session.SessionId, cancellationToken);
        var cardioTask = repository.GetCardioBlocksAsync(session.SessionId, cancellationToken);

        await Task.WhenAll(exercisesTask, warmupTask, cardioTask);

        var exercises = await exercisesTask;
        var warmup = await warmupTask;
        var cardioBlocks = await cardioTask;

        var warmupResponse = new WorkoutWarmupResponse(
            warmup is not null,
            warmup?.WarmupBlockId,
            warmup?.WarmupType,
            warmup?.DurationMinutes ?? 0,
            DeserializeItems(warmup?.ItemsJson));

        return new WorkoutTodayResponse(
            session.SessionId,
            session.Status,
            session.PrimaryGoal,
            session.SessionOrder,
            session.PlannedDurationMinutes,
            warmupResponse.Enabled,
            warmupResponse,
            cardioBlocks.Select(x => new WorkoutCardioBlockResponse(
                x.CardioBlockId,
                x.Timing,
                x.MachineType,
                x.DurationMinutes,
                x.IntensityMode,
                x.IntensityTarget,
                x.ResistanceLevel,
                x.SpeedHint,
                x.InclineHint,
                x.Completed)).ToArray(),
            exercises.Count,
            exercises.Select(x => new WorkoutExerciseResponse(
                x.WorkoutExerciseId,
                x.ExerciseId,
                x.Name,
                x.Role,
                x.TargetSets,
                x.TargetRepMin,
                x.TargetRepMax,
                x.SuggestedWeightKg,
                x.SuggestedWeightLabel,
                x.RestStrategy,
                x.RestSeconds)).ToArray());
    }

    private static string[] DeserializeItems(string? itemsJson)
    {
        if (string.IsNullOrWhiteSpace(itemsJson))
        {
            return [];
        }

        try
        {
            return JsonSerializer.Deserialize<string[]>(itemsJson) ?? [];
        }
        catch (JsonException)
        {
            return [];
        }
    }
}
