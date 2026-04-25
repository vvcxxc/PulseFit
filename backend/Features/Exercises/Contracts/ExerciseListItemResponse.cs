namespace FitFlow.Api.Features.Exercises.Contracts;

public sealed record ExerciseListItemResponse(
    long Id,
    string Name,
    string Slug,
    string MovementPattern,
    string DifficultyLevel,
    string[] RequiredEquipment);
