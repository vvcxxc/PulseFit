using System.Text.Json;

namespace FitFlow.Api.Features.Onboarding.Contracts;

public sealed record OnboardingStepRequest(int Step, JsonElement Payload);
