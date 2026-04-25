using System.Globalization;
using System.Text.Json;
using FitFlow.Api.Features.Equipment;

namespace FitFlow.Api.Features.Progression;

public sealed class ProgressionService(
    ProgressionRepository progressionRepository,
    EquipmentRepository equipmentRepository)
{
    public async Task<IReadOnlyDictionary<long, ProgressionStateRecord>> GetStatesMapAsync(
        long userId,
        IReadOnlyCollection<long> exerciseIds,
        CancellationToken cancellationToken)
    {
        var states = await progressionRepository.GetStatesByExerciseIdsAsync(userId, exerciseIds, cancellationToken);
        return states.ToDictionary(x => x.ExerciseId);
    }

    public async Task<ProgressionStateRecord?> GetStateAsync(long userId, long exerciseId, CancellationToken cancellationToken)
    {
        return await progressionRepository.GetStateAsync(userId, exerciseId, cancellationToken);
    }

    public async Task<IReadOnlyList<ProgressionStateRecord>> RefreshSessionAsync(
        long userId,
        long sessionId,
        CancellationToken cancellationToken)
    {
        var sessionResults = await progressionRepository.GetSessionExerciseResultsAsync(userId, sessionId, cancellationToken);
        if (sessionResults.Count == 0)
        {
            return [];
        }

        var previousMap = await GetStatesMapAsync(
            userId,
            sessionResults.Select(x => x.ExerciseId).ToArray(),
            cancellationToken);
        var equipment = await equipmentRepository.GetByUserIdAsync(userId, cancellationToken);

        var nextStates = new List<ProgressionStateRecord>(sessionResults.Count);
        foreach (var item in sessionResults)
        {
            var previous = previousMap.GetValueOrDefault(item.ExerciseId);
            var next = BuildNextState(item, previous, equipment);
            await progressionRepository.UpsertStateAsync(userId, next, cancellationToken);
            nextStates.Add(next);
        }

        return nextStates;
    }

    public string BuildSuggestedWeightLabel(
        string weightSystem,
        ProgressionStateRecord? state,
        IReadOnlyList<EquipmentRecord> equipment)
    {
        if (weightSystem == "bodyweight")
        {
            return "从标准动作开始，稳定后增加次数";
        }

        if (state?.NextAction == "increase_weight" && state.NextWeightKg.HasValue)
        {
            return $"建议下次尝试 {FormatWeight(state.NextWeightKg.Value)} kg";
        }

        if (state?.NextAction == "decrease_weight" && state.NextWeightKg.HasValue)
        {
            return $"建议先回调到 {FormatWeight(state.NextWeightKg.Value)} kg";
        }

        if (!string.IsNullOrWhiteSpace(state?.NextRepTarget))
        {
            return $"建议下次做到 {state.NextRepTarget}";
        }

        var step = ResolveWeightStep(weightSystem, equipment);
        if (step.HasValue)
        {
            return $"先从可控重量开始，每次递进 {FormatWeight(step.Value)} kg";
        }

        return "按上次表现保守起步";
    }

    private ProgressionStateRecord BuildNextState(
        ProgressionSessionExerciseRecord item,
        ProgressionStateRecord? previous,
        IReadOnlyList<EquipmentRecord> equipment)
    {
        var currentWeight = item.MaxActualWeightKg ?? item.SuggestedWeightKg ?? previous?.CurrentWeightKg;
        var currentRepMin = item.TargetRepMin;
        var currentRepMax = item.TargetRepMax;
        var nextRepTarget = $"{currentRepMin}-{currentRepMax}";
        var lastCompletedAt = DateTime.UtcNow;

        if (item.CompletedSetCount <= 0)
        {
            return new ProgressionStateRecord
            {
                ExerciseId = item.ExerciseId,
                ExerciseName = item.ExerciseName,
                CurrentWeightKg = currentWeight,
                CurrentRepMin = currentRepMin,
                CurrentRepMax = currentRepMax,
                LastSuccessCount = previous?.LastSuccessCount ?? 0,
                LastFailureCount = previous?.LastFailureCount ?? 0,
                NextAction = previous?.NextAction ?? "keep_weight",
                NextWeightKg = previous?.NextWeightKg ?? currentWeight,
                NextRepTarget = previous?.NextRepTarget ?? nextRepTarget,
                LastCompletedAt = previous?.LastCompletedAt ?? lastCompletedAt
            };
        }

        var isFailure = item.PainSetCount > 0 || (item.MinActualReps.HasValue && item.MinActualReps.Value < item.TargetRepMin);
        var isSuccess = !isFailure
            && item.MinActualReps.HasValue
            && item.MinActualReps.Value >= item.TargetRepMax;

        if (item.WeightSystem == "bodyweight")
        {
            return BuildBodyweightState(item, previous, isSuccess, isFailure, nextRepTarget, lastCompletedAt);
        }

        var step = ResolveWeightStep(item.WeightSystem, equipment);
        var successCount = isSuccess ? (previous?.LastSuccessCount ?? 0) + 1 : 0;
        var failureCount = isFailure ? (previous?.LastFailureCount ?? 0) + 1 : 0;
        var nextAction = "keep_weight";
        decimal? nextWeight = currentWeight;

        if (isSuccess && currentWeight.HasValue && step.HasValue)
        {
            nextAction = "increase_weight";
            nextWeight = currentWeight.Value + step.Value;
        }
        else if (isFailure && currentWeight.HasValue && step.HasValue && failureCount >= 2)
        {
            nextAction = "decrease_weight";
            nextWeight = Math.Max(0, currentWeight.Value - step.Value);
        }
        else if (isSuccess)
        {
            nextAction = "keep_weight";
        }

        return new ProgressionStateRecord
        {
            ExerciseId = item.ExerciseId,
            ExerciseName = item.ExerciseName,
            CurrentWeightKg = currentWeight,
            CurrentRepMin = currentRepMin,
            CurrentRepMax = currentRepMax,
            LastSuccessCount = successCount,
            LastFailureCount = failureCount,
            NextAction = nextAction,
            NextWeightKg = nextWeight,
            NextRepTarget = nextRepTarget,
            LastCompletedAt = lastCompletedAt
        };
    }

    private static ProgressionStateRecord BuildBodyweightState(
        ProgressionSessionExerciseRecord item,
        ProgressionStateRecord? previous,
        bool isSuccess,
        bool isFailure,
        string nextRepTarget,
        DateTime lastCompletedAt)
    {
        var successCount = isSuccess ? (previous?.LastSuccessCount ?? 0) + 1 : 0;
        var failureCount = isFailure ? (previous?.LastFailureCount ?? 0) + 1 : 0;
        var nextAction = "keep_weight";
        var repMin = item.TargetRepMin;
        var repMax = item.TargetRepMax;

        if (isSuccess)
        {
            nextAction = "increase_reps";
            nextRepTarget = $"{repMin + 1}-{repMax + 1}";
        }
        else if (isFailure && failureCount >= 2 && repMin > 1 && repMax > 2)
        {
            nextAction = "decrease_reps";
            nextRepTarget = $"{Math.Max(1, repMin - 1)}-{Math.Max(2, repMax - 1)}";
        }

        return new ProgressionStateRecord
        {
            ExerciseId = item.ExerciseId,
            ExerciseName = item.ExerciseName,
            CurrentWeightKg = null,
            CurrentRepMin = repMin,
            CurrentRepMax = repMax,
            LastSuccessCount = successCount,
            LastFailureCount = failureCount,
            NextAction = nextAction,
            NextWeightKg = null,
            NextRepTarget = nextRepTarget,
            LastCompletedAt = lastCompletedAt
        };
    }

    private decimal? ResolveWeightStep(string weightSystem, IReadOnlyList<EquipmentRecord> equipment)
    {
        var candidates = equipment
            .Where(x => x.Available && string.Equals(x.WeightSystem, weightSystem, StringComparison.OrdinalIgnoreCase))
            .ToArray();

        var directStep = candidates
            .Where(x => x.WeightStepKg.HasValue && x.WeightStepKg.Value > 0)
            .Select(x => x.MicroStepSupported ? x.WeightStepKg!.Value / 2m : x.WeightStepKg!.Value)
            .DefaultIfEmpty()
            .Min();

        if (directStep > 0)
        {
            return directStep;
        }

        if (weightSystem == "plate_loaded")
        {
            var plateStep = candidates
                .Select(x => ResolvePlateLoadedStep(x.PlateInventoryJson))
                .Where(x => x.HasValue && x.Value > 0)
                .DefaultIfEmpty()
                .Min();

            if (plateStep.HasValue && plateStep.Value > 0)
            {
                return plateStep.Value;
            }
        }

        return null;
    }

    private static decimal? ResolvePlateLoadedStep(string? plateInventoryJson)
    {
        if (string.IsNullOrWhiteSpace(plateInventoryJson))
        {
            return null;
        }

        try
        {
            var inventory = JsonSerializer.Deserialize<Dictionary<string, int>>(plateInventoryJson);
            if (inventory is null || inventory.Count == 0)
            {
                return null;
            }

            var smallestPair = inventory
                .Where(x => x.Value >= 2)
                .Select(x => decimal.Parse(x.Key, CultureInfo.InvariantCulture) * 2m)
                .DefaultIfEmpty()
                .Min();

            return smallestPair > 0 ? smallestPair : null;
        }
        catch (JsonException)
        {
            return null;
        }
        catch (FormatException)
        {
            return null;
        }
    }

    private static string FormatWeight(decimal value)
    {
        return value % 1 == 0 ? value.ToString("0", CultureInfo.InvariantCulture) : value.ToString("0.##", CultureInfo.InvariantCulture);
    }
}
