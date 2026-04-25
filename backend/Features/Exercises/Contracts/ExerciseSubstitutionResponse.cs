namespace FitFlow.Api.Features.Exercises.Contracts;

public sealed record ExerciseSubstitutionResponse(
    long ExerciseId,
    string Name,
    string Reason,
    int Priority);
