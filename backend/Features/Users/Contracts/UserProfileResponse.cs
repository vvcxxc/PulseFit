namespace FitFlow.Api.Features.Users.Contracts;

public sealed record UserProfileResponse(
    long UserId,
    string? Goal,
    string? ExperienceLevel,
    int? DaysPerWeek,
    int? SessionMinutes,
    string? TrainingScene,
    string? PreferredSessionOrder,
    string? Gender,
    int? Age,
    decimal? HeightCm,
    decimal? WeightKg,
    string[] Limitations,
    string[] PrimaryFocus,
    string[] SecondaryFocus,
    string[] DislikedExercises,
    string? CardioPreference,
    bool ProfileCompleted);
