namespace FitFlow.Api.Features.Exercises;

public sealed class ExerciseDetailRecord
{
    public long Id { get; init; }
    public string Name { get; init; } = string.Empty;
    public string Slug { get; init; } = string.Empty;
    public string MovementPattern { get; init; } = string.Empty;
    public string DifficultyLevel { get; init; } = string.Empty;
    public string? InstructionSummary { get; init; }
}
