namespace FitFlow.Api.Features.Progression;

public sealed class ProgressionStateRecord
{
    public long ExerciseId { get; init; }
    public string ExerciseName { get; init; } = string.Empty;
    public decimal? CurrentWeightKg { get; init; }
    public int? CurrentRepMin { get; init; }
    public int? CurrentRepMax { get; init; }
    public int LastSuccessCount { get; init; }
    public int LastFailureCount { get; init; }
    public string NextAction { get; init; } = "keep_weight";
    public decimal? NextWeightKg { get; init; }
    public string? NextRepTarget { get; init; }
    public DateTime? LastCompletedAt { get; init; }
}
