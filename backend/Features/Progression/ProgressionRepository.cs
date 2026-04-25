using Dapper;
using FitFlow.Api.Infrastructure.Persistence;

namespace FitFlow.Api.Features.Progression;

public sealed class ProgressionRepository(IFitFlowDbConnectionFactory connectionFactory)
{
    public async Task<IReadOnlyList<ProgressionStateRecord>> GetStatesByExerciseIdsAsync(
        long userId,
        IReadOnlyCollection<long> exerciseIds,
        CancellationToken cancellationToken)
    {
        if (exerciseIds.Count == 0)
        {
            return [];
        }

        const string sql = """
            select
                ps.exercise_id as ExerciseId,
                e.name as ExerciseName,
                ps.current_weight_kg as CurrentWeightKg,
                ps.current_rep_min as CurrentRepMin,
                ps.current_rep_max as CurrentRepMax,
                ps.last_success_count as LastSuccessCount,
                ps.last_failure_count as LastFailureCount,
                ps.next_action as NextAction,
                ps.next_weight_kg as NextWeightKg,
                ps.next_rep_target as NextRepTarget,
                ps.last_completed_at as LastCompletedAt
            from progression_states ps
            inner join exercises e on e.id = ps.exercise_id
            where ps.user_id = @UserId
              and ps.exercise_id in @ExerciseIds;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        var items = await connection.QueryAsync<ProgressionStateRecord>(new CommandDefinition(
            sql,
            new { UserId = userId, ExerciseIds = exerciseIds.ToArray() },
            cancellationToken: cancellationToken));

        return items.ToList();
    }

    public async Task<ProgressionStateRecord?> GetStateAsync(long userId, long exerciseId, CancellationToken cancellationToken)
    {
        const string sql = """
            select
                ps.exercise_id as ExerciseId,
                e.name as ExerciseName,
                ps.current_weight_kg as CurrentWeightKg,
                ps.current_rep_min as CurrentRepMin,
                ps.current_rep_max as CurrentRepMax,
                ps.last_success_count as LastSuccessCount,
                ps.last_failure_count as LastFailureCount,
                ps.next_action as NextAction,
                ps.next_weight_kg as NextWeightKg,
                ps.next_rep_target as NextRepTarget,
                ps.last_completed_at as LastCompletedAt
            from progression_states ps
            inner join exercises e on e.id = ps.exercise_id
            where ps.user_id = @UserId
              and ps.exercise_id = @ExerciseId
            limit 1;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        return await connection.QuerySingleOrDefaultAsync<ProgressionStateRecord>(new CommandDefinition(
            sql,
            new { UserId = userId, ExerciseId = exerciseId },
            cancellationToken: cancellationToken));
    }

    public async Task<IReadOnlyList<ProgressionSessionExerciseRecord>> GetSessionExerciseResultsAsync(
        long userId,
        long sessionId,
        CancellationToken cancellationToken)
    {
        const string sql = """
            select
                we.exercise_id as ExerciseId,
                e.name as ExerciseName,
                we.weight_system as WeightSystem,
                we.target_rep_min as TargetRepMin,
                we.target_rep_max as TargetRepMax,
                we.suggested_weight_kg as SuggestedWeightKg,
                max(ws.actual_weight_kg) as MaxActualWeightKg,
                min(ws.actual_reps) as MinActualReps,
                max(ws.actual_reps) as MaxActualReps,
                sum(case when ws.completed = 1 then 1 else 0 end) as CompletedSetCount,
                sum(case when ws.pain_flag = 1 then 1 else 0 end) as PainSetCount
            from workout_sessions s
            inner join workout_exercises we on we.session_id = s.id
            inner join exercises e on e.id = we.exercise_id
            left join workout_sets ws on ws.workout_exercise_id = we.id
            where s.id = @SessionId
              and s.user_id = @UserId
            group by
                we.exercise_id,
                e.name,
                we.weight_system,
                we.target_rep_min,
                we.target_rep_max,
                we.suggested_weight_kg,
                we.order_index
            order by we.order_index;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        var items = await connection.QueryAsync<ProgressionSessionExerciseRecord>(new CommandDefinition(
            sql,
            new { UserId = userId, SessionId = sessionId },
            cancellationToken: cancellationToken));

        return items.ToList();
    }

    public async Task UpsertStateAsync(long userId, ProgressionStateRecord state, CancellationToken cancellationToken)
    {
        const string sql = """
            insert into progression_states (
                user_id,
                exercise_id,
                current_weight_kg,
                current_rep_min,
                current_rep_max,
                last_success_count,
                last_failure_count,
                next_action,
                next_weight_kg,
                next_rep_target,
                last_completed_at
            ) values (
                @UserId,
                @ExerciseId,
                @CurrentWeightKg,
                @CurrentRepMin,
                @CurrentRepMax,
                @LastSuccessCount,
                @LastFailureCount,
                @NextAction,
                @NextWeightKg,
                @NextRepTarget,
                @LastCompletedAt
            )
            on duplicate key update
                current_weight_kg = values(current_weight_kg),
                current_rep_min = values(current_rep_min),
                current_rep_max = values(current_rep_max),
                last_success_count = values(last_success_count),
                last_failure_count = values(last_failure_count),
                next_action = values(next_action),
                next_weight_kg = values(next_weight_kg),
                next_rep_target = values(next_rep_target),
                last_completed_at = values(last_completed_at);
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await connection.ExecuteAsync(new CommandDefinition(
            sql,
            new
            {
                UserId = userId,
                state.ExerciseId,
                state.CurrentWeightKg,
                state.CurrentRepMin,
                state.CurrentRepMax,
                state.LastSuccessCount,
                state.LastFailureCount,
                state.NextAction,
                state.NextWeightKg,
                state.NextRepTarget,
                state.LastCompletedAt
            },
            cancellationToken: cancellationToken));
    }
}
