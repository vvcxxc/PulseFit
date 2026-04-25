namespace FitFlow.Api.Features.Workouts;

public sealed class WorkoutHistoryRecord
{
    public long SessionId { get; init; }
    public DateTime SessionDate { get; init; }
    public string PrimaryGoal { get; init; } = string.Empty;
    public string Status { get; init; } = string.Empty;
    public int PlannedDurationMinutes { get; init; }
    public int? ActualDurationMinutes { get; init; }
    public int ExerciseCount { get; init; }
}
