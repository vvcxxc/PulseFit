namespace FitFlow.Api.Features.Users;

public sealed class UserProfileUpdateModel
{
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
    public string[]? Limitations { get; init; }
    public string[]? PrimaryFocus { get; init; }
    public string[]? SecondaryFocus { get; init; }
    public string[]? DislikedExercises { get; init; }
    public string? CardioPreference { get; init; }
}
