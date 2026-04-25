namespace FitFlow.Api.Features.Onboarding.Contracts;

public sealed record OnboardingCompleteResponse(
    bool Completed,
    long? GeneratedSessionId);
