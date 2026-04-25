namespace FitFlow.Api.Features.Users;

public sealed class UserProfileRecord
{
    public long UserId { get; init; }
    public string? Status { get; init; }
    public string? Goal { get; init; }
    public string? ExperienceLevel { get; init; }
    public int? DaysPerWeek { get; init; }
    public int? SessionMinutes { get; init; }
    public string? TrainingScene { get; init; }
    public string? PreferredSessionOrder { get; init; }
    public string? Gender { get; init; }
    public int? Age { get; init; }
    public decimal? HeightCm { get; init; }
    public decimal? WeightKg { get; init; }
    public string? LimitationsJson { get; init; }
    public string? PrimaryFocusJson { get; init; }
    public string? SecondaryFocusJson { get; init; }
    public string? DislikedExercisesJson { get; init; }
    public string? CardioPreference { get; init; }
    public bool ProfileCompleted { get; init; }
}
