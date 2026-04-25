namespace FitFlow.Api.Features.Workouts.Contracts;

public sealed record CardioRecordRequest(
    long? CardioBlockId,
    int DurationMinutes,
    string IntensityMode,
    bool Completed);
