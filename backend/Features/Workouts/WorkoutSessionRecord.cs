namespace FitFlow.Api.Features.Workouts;

public sealed class WorkoutSessionRecord
{
    public long SessionId { get; init; }
    public string Status { get; init; } = "planned";
    public string PrimaryGoal { get; init; } = "maintenance";
    public string SessionOrder { get; init; } = "strength_first";
    public int PlannedDurationMinutes { get; init; }
}

public sealed class WarmupBlockRecord
{
    public long WarmupBlockId { get; init; }
    public string WarmupType { get; init; } = "general";
    public int DurationMinutes { get; init; }
    public string? ItemsJson { get; init; }
}

public sealed class CardioBlockRecord
{
    public long CardioBlockId { get; init; }
    public string Timing { get; init; } = "post_strength";
    public string MachineType { get; init; } = "treadmill";
    public int DurationMinutes { get; init; }
    public string IntensityMode { get; init; } = "steady";
    public string? IntensityTarget { get; init; }
    public string? ResistanceLevel { get; init; }
    public string? SpeedHint { get; init; }
    public string? InclineHint { get; init; }
    public bool Completed { get; init; }
}
