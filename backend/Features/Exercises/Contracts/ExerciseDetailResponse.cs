namespace FitFlow.Api.Features.Exercises.Contracts;

public sealed record ExerciseDetailResponse(
    long Id,
    string Name,
    string Slug,
    string MovementPattern,
    string DifficultyLevel,
    string InstructionSummary);
