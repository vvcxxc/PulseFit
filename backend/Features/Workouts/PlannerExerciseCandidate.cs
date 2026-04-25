namespace FitFlow.Api.Features.Workouts;

public sealed class PlannerExerciseCandidate
{
    public long Id { get; init; }
    public string Name { get; init; } = string.Empty;
    public string Slug { get; init; } = string.Empty;
    public string MovementPattern { get; init; } = string.Empty;
    public string DifficultyLevel { get; init; } = "beginner";
    public string RequiredEquipmentJson { get; init; } = "[]";
    public string SupportedWeightSystemsJson { get; init; } = "[]";
    public int DefaultRestSeconds { get; init; }
    public string DefaultIntervalStrategy { get; init; } = "rest_only";
}

public sealed class WorkoutTemplateRecord
{
    public long Id { get; init; }
    public string Goal { get; init; } = string.Empty;
    public string ExperienceLevel { get; init; } = string.Empty;
    public int DaysPerWeek { get; init; }
    public string SplitType { get; init; } = string.Empty;
    public string DayCode { get; init; } = string.Empty;
    public string TargetPatternsJson { get; init; } = "[]";
    public int DefaultDurationMinutes { get; init; }
    public bool SupportsPostCardio { get; init; }
}
