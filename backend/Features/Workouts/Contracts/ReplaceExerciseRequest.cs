namespace FitFlow.Api.Features.Workouts.Contracts;

public sealed record ReplaceExerciseRequest(long WorkoutExerciseId, long TargetExerciseId);
