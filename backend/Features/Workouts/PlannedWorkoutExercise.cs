namespace FitFlow.Api.Features.Workouts;

public sealed class PlannedWorkoutExercise
{
    public long ExerciseId { get; init; }
    public string ExerciseRole { get; init; } = "accessory";
    public int TargetSets { get; init; }
    public int TargetRepMin { get; init; }
    public int TargetRepMax { get; init; }
    public decimal? SuggestedWeightKg { get; init; }
    public string? SuggestedWeightLabel { get; init; }
    public string WeightSystem { get; init; } = "bodyweight";
    public string RestStrategy { get; init; } = "rest_only";
    public int RestSeconds { get; init; }
}
