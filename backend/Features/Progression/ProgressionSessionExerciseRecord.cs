namespace FitFlow.Api.Features.Progression;

public sealed class ProgressionSessionExerciseRecord
{
    public long ExerciseId { get; init; }
    public string ExerciseName { get; init; } = string.Empty;
    public string WeightSystem { get; init; } = "bodyweight";
    public int TargetRepMin { get; init; }
    public int TargetRepMax { get; init; }
    public decimal? SuggestedWeightKg { get; init; }
    public decimal? MaxActualWeightKg { get; init; }
    public int? MinActualReps { get; init; }
    public int? MaxActualReps { get; init; }
    public int CompletedSetCount { get; init; }
    public int PainSetCount { get; init; }
}
