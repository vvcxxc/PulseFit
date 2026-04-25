namespace FitFlow.Api.Features.Workouts.Contracts;

public sealed record GenerateWorkoutRequest(string? FatigueMode, bool ForceRegenerate = false);
