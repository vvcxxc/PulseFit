namespace FitFlow.Api.Features.Onboarding.Contracts;

public sealed record OnboardingStateResponse(
    int CurrentStep,
    bool Completed,
    OnboardingSnapshot Snapshot);

public sealed record OnboardingSnapshot(
    string? Goal,
    string? ExperienceLevel,
    int? DaysPerWeek,
    int? SessionMinutes,
    string? TrainingScene,
    bool HasEquipment);
