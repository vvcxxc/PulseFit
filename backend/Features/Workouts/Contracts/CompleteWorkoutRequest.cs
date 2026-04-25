namespace FitFlow.Api.Features.Workouts.Contracts;

public sealed record CompleteWorkoutRequest(
    int? ActualDurationMinutes,
    int? CompletedExerciseCount,
    int? CompletedSetCount);

public sealed record CompleteWorkoutResponse(
    bool Saved,
    string Status,
    ProgressionUpdateResponse[] ProgressionUpdates);

public sealed record ProgressionUpdateResponse(
    long ExerciseId,
    string ExerciseName,
    string NextAction,
    decimal? NextWeightKg,
    string? NextRepTarget);
