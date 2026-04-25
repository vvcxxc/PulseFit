namespace FitFlow.Api.Features.Exercises;

public sealed class ExerciseSubstitutionRecord
{
    public long ExerciseId { get; init; }
    public string Name { get; init; } = string.Empty;
    public string Reason { get; init; } = string.Empty;
    public int Priority { get; init; }
}
