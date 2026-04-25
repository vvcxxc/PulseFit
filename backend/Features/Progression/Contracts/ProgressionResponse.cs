namespace FitFlow.Api.Features.Progression.Contracts;

public sealed record ProgressionResponse(
    long ExerciseId,
    string ExerciseName,
    decimal? CurrentWeightKg,
    int? CurrentRepMin,
    int? CurrentRepMax,
    int LastSuccessCount,
    int LastFailureCount,
    string NextAction,
    decimal? NextWeightKg,
    string? NextRepTarget,
    DateTime? LastCompletedAt);
