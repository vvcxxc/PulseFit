namespace FitFlow.Api.Features.Workouts.Contracts;

public sealed record WorkoutTodayResponse(
    long SessionId,
    string Status,
    string PrimaryGoal,
    string SessionOrder,
    int PlannedDurationMinutes,
    bool WarmupEnabled,
    WorkoutWarmupResponse Warmup,
    WorkoutCardioBlockResponse[] CardioBlocks,
    int ExerciseCount,
    WorkoutExerciseResponse[] Exercises);

public sealed record WorkoutWarmupResponse(
    bool Enabled,
    long? WarmupBlockId,
    string? WarmupType,
    int DurationMinutes,
    string[] Items);

public sealed record WorkoutExerciseResponse(
    long WorkoutExerciseId,
    long ExerciseId,
    string Name,
    string Role,
    int TargetSets,
    int TargetRepMin,
    int TargetRepMax,
    decimal? SuggestedWeightKg,
    string? SuggestedWeightLabel,
    string RestStrategy,
    int RestSeconds);

public sealed record WorkoutCardioBlockResponse(
    long CardioBlockId,
    string Timing,
    string MachineType,
    int DurationMinutes,
    string IntensityMode,
    string? IntensityTarget,
    string? ResistanceLevel,
    string? SpeedHint,
    string? InclineHint,
    bool Completed);
