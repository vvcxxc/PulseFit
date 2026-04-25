namespace FitFlow.Api.Features.Workouts.Contracts;

public sealed record SkipExerciseRequest(long WorkoutExerciseId, string? Reason);
