namespace FitFlow.Api.Features.Workouts.Contracts;

public sealed record WorkoutSetRecordRequest(
    long WorkoutExerciseId,
    int SetIndex,
    int? TargetReps,
    int? ActualReps,
    decimal? ActualWeightKg,
    decimal? BarWeightKg,
    object? PlateDetail,
    decimal? Rpe,
    string? EffortLabel,
    bool Completed,
    bool PainFlag);
