using System.Text.Json;
using FitFlow.Api.Features.Equipment;
using FitFlow.Api.Features.Users;

namespace FitFlow.Api.Features.Workouts;

public sealed class WorkoutPlannerService(
    UsersRepository usersRepository,
    EquipmentRepository equipmentRepository,
    WorkoutsRepository workoutsRepository,
    Progression.ProgressionService progressionService)
{
    public async Task<long> GenerateTodayAsync(long userId, string fatigueMode, bool forceRegenerate, CancellationToken cancellationToken)
    {
        var existing = await workoutsRepository.GetLatestTodayAsync(userId, DateOnly.FromDateTime(DateTime.Today), cancellationToken);
        IReadOnlyList<long> previousExerciseIds = [];
        if (existing is not null && !forceRegenerate)
        {
            return existing.SessionId;
        }

        if (existing is not null && forceRegenerate)
        {
            previousExerciseIds = await workoutsRepository.GetExerciseIdsBySessionAsync(existing.SessionId, cancellationToken);
            await workoutsRepository.DeleteSessionAsync(userId, existing.SessionId, cancellationToken);
        }

        var profile = await usersRepository.GetProfileAsync(userId, cancellationToken)
            ?? throw new InvalidOperationException("profile not found");
        var equipment = await equipmentRepository.GetByUserIdAsync(userId, cancellationToken);
        var exercisePool = await workoutsRepository.GetActiveExercisesAsync(cancellationToken);
        if (exercisePool.Count == 0)
        {
            throw new InvalidOperationException("exercise library is empty");
        }

        var sessionOrder = ResolveSessionOrder(profile.Goal, profile.PreferredSessionOrder);
        var patterns = await ResolvePatternsAsync(
            profile.DaysPerWeek ?? 3, profile.Goal ?? "maintenance",
            profile.ExperienceLevel ?? "beginner", userId, cancellationToken);
        var planned = SelectExercises(patterns, equipment, exercisePool, previousExerciseIds, fatigueMode, forceRegenerate);
        if (planned.Count == 0)
        {
            throw new InvalidOperationException("no exercises match current profile and equipment");
        }

        var progressionMap = await progressionService.GetStatesMapAsync(
            userId,
            planned.Select(x => x.ExerciseId).ToArray(),
            cancellationToken);
        planned = planned
            .Select(item =>
            {
                var state = progressionMap.GetValueOrDefault(item.ExerciseId);
                return new PlannedWorkoutExercise
                {
                    ExerciseId = item.ExerciseId,
                    ExerciseRole = item.ExerciseRole,
                    TargetSets = item.TargetSets,
                    TargetRepMin = item.TargetRepMin,
                    TargetRepMax = item.TargetRepMax,
                    SuggestedWeightKg = state?.NextWeightKg ?? item.SuggestedWeightKg,
                    SuggestedWeightLabel = progressionService.BuildSuggestedWeightLabel(item.WeightSystem, state, equipment),
                    WeightSystem = item.WeightSystem,
                    RestStrategy = item.RestStrategy,
                    RestSeconds = item.RestSeconds
                };
            })
            .ToList();

        return await workoutsRepository.CreateSessionAsync(
            userId,
            profile.Goal ?? "maintenance",
            sessionOrder,
            profile.SessionMinutes ?? 45,
            fatigueMode,
            planned,
            cancellationToken);
    }

    private static string ResolveSessionOrder(string? goal, string? preferredSessionOrder)
    {
        if (!string.IsNullOrWhiteSpace(preferredSessionOrder) && preferredSessionOrder != "auto")
        {
            if (goal == "muscle_gain" && preferredSessionOrder == "cardio_first")
            {
                return "strength_first";
            }

            return preferredSessionOrder;
        }

        return goal == "endurance" ? "cardio_first" : "strength_first";
    }

    private async Task<string[]> ResolvePatternsAsync(
        int daysPerWeek, string goal, string experienceLevel, long userId, CancellationToken cancellationToken)
    {
        var templates = await workoutsRepository.GetTemplatesAsync(goal, experienceLevel, daysPerWeek, cancellationToken);
        if (templates.Count == 0)
            templates = await workoutsRepository.GetTemplatesAsync(goal, "beginner", daysPerWeek, cancellationToken);

        if (templates.Count > 0)
        {
            var completedThisWeek = await workoutsRepository.GetCompletedSessionCountThisWeekAsync(userId, cancellationToken);
            var dayIndex = completedThisWeek % templates.Count;
            var template = templates[dayIndex];
            var patterns = JsonSerializer.Deserialize<string[]>(template.TargetPatternsJson);
            if (patterns is { Length: > 0 })
                return patterns;
        }

        if (daysPerWeek >= 4)
            return ["horizontal_push", "horizontal_pull", "vertical_push", "vertical_pull", "shoulder_isolation"];

        return goal == "endurance"
            ? ["cardio", "horizontal_push", "horizontal_pull", "core"]
            : ["horizontal_push", "horizontal_pull", "knee_dominant", "core"];
    }

    private static IReadOnlyList<PlannedWorkoutExercise> SelectExercises(
        string[] patterns,
        IReadOnlyList<EquipmentRecord> equipment,
        IReadOnlyList<PlannerExerciseCandidate> pool,
        IReadOnlyList<long> previousExerciseIds,
        string fatigueMode,
        bool forceRegenerate)
    {
        var availableTypes = equipment.Where(x => x.Available).Select(x => x.EquipmentType).Append("bodyweight").ToHashSet(StringComparer.OrdinalIgnoreCase);
        var result = new List<PlannedWorkoutExercise>();
        var previousSet = previousExerciseIds.ToHashSet();
        var maxExercises = fatigueMode switch
        {
            "time_limited" => Math.Min(3, patterns.Length),
            _ => patterns.Length
        };

        foreach (var pattern in patterns)
        {
            if (result.Count >= maxExercises)
            {
                break;
            }

            var candidates = pool.Where(x =>
                x.MovementPattern == pattern &&
                IsEquipmentSatisfied(x.RequiredEquipmentJson, availableTypes)).ToList();

            if (candidates.Count == 0)
            {
                continue;
            }

            var selectable = forceRegenerate
                ? candidates.Where(x => !previousSet.Contains(x.Id)).ToList()
                : candidates;

            if (selectable.Count == 0)
            {
                selectable = candidates;
            }

            var match = selectable.Count == 1
                ? selectable[0]
                : selectable[Random.Shared.Next(selectable.Count)];

            if (match is null)
            {
                continue;
            }

            var targetSets = result.Count == 0 ? 4 : 3;
            if (fatigueMode == "tired")
            {
                targetSets = Math.Max(2, targetSets - 1);
            }
            else if (fatigueMode == "time_limited")
            {
                targetSets = Math.Max(2, targetSets - (result.Count == 0 ? 1 : 0));
            }
            else if (fatigueMode == "pain_caution")
            {
                targetSets = Math.Max(2, targetSets - 1);
            }

            var targetRepMin = pattern is "shoulder_isolation" or "core" ? 10 : 8;
            var targetRepMax = pattern is "shoulder_isolation" or "core" ? 15 : 12;
            if (fatigueMode == "pain_caution")
            {
                targetRepMin += 2;
                targetRepMax += 2;
            }

            result.Add(new PlannedWorkoutExercise
            {
                ExerciseId = match.Id,
                ExerciseRole = result.Count == 0 ? "main_lift" : result.Count < 3 ? "secondary_lift" : "accessory",
                TargetSets = targetSets,
                TargetRepMin = targetRepMin,
                TargetRepMax = targetRepMax,
                SuggestedWeightLabel = "按上次表现或保守起步",
                WeightSystem = ResolveWeightSystem(match.SupportedWeightSystemsJson, availableTypes),
                RestStrategy = match.DefaultIntervalStrategy,
                RestSeconds = match.DefaultRestSeconds <= 0 ? 60 : match.DefaultRestSeconds
            });
        }

        return result;
    }

    private static string ResolveWeightSystem(string supportedWeightSystemsJson, HashSet<string> availableTypes)
    {
        var supported = JsonSerializer.Deserialize<string[]>(supportedWeightSystemsJson) ?? [];
        var equipToWeightSystem = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            ["barbell"] = "plate_loaded",
            ["dumbbell"] = "fixed_weight",
            ["treadmill"] = "cardio_machine"
        };

        foreach (var ws in supported)
        {
            if (ws == "bodyweight")
                continue;
            var hasEquip = equipToWeightSystem.Any(kv => kv.Value == ws && availableTypes.Contains(kv.Key));
            if (hasEquip)
                return ws;
        }

        return supported.Contains("bodyweight") ? "bodyweight" : supported.FirstOrDefault() ?? "bodyweight";
    }

    private static bool IsEquipmentSatisfied(string requiredEquipmentJson, HashSet<string> availableTypes)
    {
        var required = JsonSerializer.Deserialize<string[]>(requiredEquipmentJson) ?? [];
        return required.Length == 0 || required.Any(x => availableTypes.Contains(x));
    }
}
