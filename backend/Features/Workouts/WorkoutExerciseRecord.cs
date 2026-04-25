namespace FitFlow.Api.Features.Workouts;

public sealed class WorkoutExerciseRecord
{
    public long WorkoutExerciseId { get; init; }
    public long ExerciseId { get; init; }
    public string Name { get; init; } = string.Empty;
    public string Role { get; init; } = string.Empty;
    public int TargetSets { get; init; }
    public int TargetRepMin { get; init; }
    public int TargetRepMax { get; init; }
    public decimal? SuggestedWeightKg { get; init; }
    public string? SuggestedWeightLabel { get; init; }
    public string RestStrategy { get; init; } = "rest_only";
    public int RestSeconds { get; init; }
}
