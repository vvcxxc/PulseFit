namespace FitFlow.Api.Features.Workouts.Contracts;

public sealed record WorkoutHistoryItemResponse(
    long SessionId,
    string SessionDate,
    string PrimaryGoal,
    string Status,
    int PlannedDurationMinutes,
    int? ActualDurationMinutes,
    int ExerciseCount);
