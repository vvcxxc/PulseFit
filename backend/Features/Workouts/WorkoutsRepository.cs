using System.Text.Json;
using Dapper;
using FitFlow.Api.Features.Workouts.Contracts;
using FitFlow.Api.Infrastructure.Persistence;

namespace FitFlow.Api.Features.Workouts;

public sealed class WorkoutsRepository(IFitFlowDbConnectionFactory connectionFactory)
{
    public async Task<WorkoutSessionRecord?> GetLatestTodayAsync(long userId, DateOnly sessionDate, CancellationToken cancellationToken)
    {
        const string sql = """
            select
                id as SessionId,
                status as Status,
                primary_goal as PrimaryGoal,
                session_order as SessionOrder,
                planned_duration_minutes as PlannedDurationMinutes
            from workout_sessions
            where user_id = @UserId and session_date = @SessionDate
            order by id desc
            limit 1;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        return await connection.QuerySingleOrDefaultAsync<WorkoutSessionRecord>(new CommandDefinition(
            sql,
            new { UserId = userId, SessionDate = sessionDate.ToDateTime(TimeOnly.MinValue) },
            cancellationToken: cancellationToken));
    }

    public async Task<WorkoutSessionRecord?> GetByIdAsync(long userId, long sessionId, CancellationToken cancellationToken)
    {
        const string sql = """
            select
                id as SessionId,
                status as Status,
                primary_goal as PrimaryGoal,
                session_order as SessionOrder,
                planned_duration_minutes as PlannedDurationMinutes
            from workout_sessions
            where user_id = @UserId and id = @SessionId
            limit 1;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        return await connection.QuerySingleOrDefaultAsync<WorkoutSessionRecord>(new CommandDefinition(
            sql,
            new { UserId = userId, SessionId = sessionId },
            cancellationToken: cancellationToken));
    }

    public async Task<IReadOnlyList<WorkoutExerciseRecord>> GetExercisesAsync(long sessionId, CancellationToken cancellationToken)
    {
        const string sql = """
            select
                we.id as WorkoutExerciseId,
                we.exercise_id as ExerciseId,
                e.name as Name,
                we.exercise_role as Role,
                we.target_sets as TargetSets,
                we.target_rep_min as TargetRepMin,
                we.target_rep_max as TargetRepMax,
                we.suggested_weight_kg as SuggestedWeightKg,
                we.suggested_weight_label as SuggestedWeightLabel,
                we.rest_strategy as RestStrategy,
                we.rest_seconds as RestSeconds
            from workout_exercises we
            inner join exercises e on e.id = we.exercise_id
            where we.session_id = @SessionId
            order by we.order_index;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        var items = await connection.QueryAsync<WorkoutExerciseRecord>(new CommandDefinition(
            sql,
            new { SessionId = sessionId },
            cancellationToken: cancellationToken));

        return items.ToList();
    }

    public async Task<IReadOnlyList<long>> GetExerciseIdsBySessionAsync(long sessionId, CancellationToken cancellationToken)
    {
        const string sql = """
            select exercise_id
            from workout_exercises
            where session_id = @SessionId
            order by order_index;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        var items = await connection.QueryAsync<long>(new CommandDefinition(
            sql,
            new { SessionId = sessionId },
            cancellationToken: cancellationToken));

        return items.ToList();
    }

    public async Task<WarmupBlockRecord?> GetWarmupAsync(long sessionId, CancellationToken cancellationToken)
    {
        const string sql = """
            select
                id as WarmupBlockId,
                warmup_type as WarmupType,
                duration_minutes as DurationMinutes,
                cast(items_json as char) as ItemsJson
            from warmup_blocks
            where session_id = @SessionId
            order by id
            limit 1;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        return await connection.QuerySingleOrDefaultAsync<WarmupBlockRecord>(new CommandDefinition(
            sql,
            new { SessionId = sessionId },
            cancellationToken: cancellationToken));
    }

    public async Task<IReadOnlyList<CardioBlockRecord>> GetCardioBlocksAsync(long sessionId, CancellationToken cancellationToken)
    {
        const string sql = """
            select
                id as CardioBlockId,
                timing as Timing,
                machine_type as MachineType,
                duration_minutes as DurationMinutes,
                intensity_mode as IntensityMode,
                intensity_target as IntensityTarget,
                resistance_level as ResistanceLevel,
                speed_hint as SpeedHint,
                incline_hint as InclineHint,
                completed as Completed
            from cardio_blocks
            where session_id = @SessionId
            order by id;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        var items = await connection.QueryAsync<CardioBlockRecord>(new CommandDefinition(
            sql,
            new { SessionId = sessionId },
            cancellationToken: cancellationToken));

        return items.ToList();
    }

    public async Task<IReadOnlyList<PlannerExerciseCandidate>> GetActiveExercisesAsync(CancellationToken cancellationToken)
    {
        const string sql = """
            select
                id,
                name,
                slug,
                movement_pattern as MovementPattern,
                difficulty_level as DifficultyLevel,
                cast(required_equipment_json as char) as RequiredEquipmentJson,
                cast(supported_weight_systems_json as char) as SupportedWeightSystemsJson,
                default_rest_seconds as DefaultRestSeconds,
                default_interval_strategy as DefaultIntervalStrategy
            from exercises
            where status = 'active';
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        var items = await connection.QueryAsync<PlannerExerciseCandidate>(new CommandDefinition(sql, cancellationToken: cancellationToken));
        return items.ToList();
    }

    public async Task<IReadOnlyList<WorkoutTemplateRecord>> GetTemplatesAsync(
        string goal, string experienceLevel, int daysPerWeek, CancellationToken cancellationToken)
    {
        const string sql = """
            select
                id, goal, experience_level as ExperienceLevel,
                days_per_week as DaysPerWeek, split_type as SplitType,
                day_code as DayCode,
                cast(target_patterns_json as char) as TargetPatternsJson,
                default_duration_minutes as DefaultDurationMinutes,
                supports_post_cardio as SupportsPostCardio
            from workout_templates
            where goal = @Goal
              and experience_level = @ExperienceLevel
              and days_per_week = @DaysPerWeek
            order by id;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        var items = await connection.QueryAsync<WorkoutTemplateRecord>(new CommandDefinition(
            sql, new { Goal = goal, ExperienceLevel = experienceLevel, DaysPerWeek = daysPerWeek },
            cancellationToken: cancellationToken));
        return items.ToList();
    }

    public async Task<int> GetCompletedSessionCountThisWeekAsync(long userId, CancellationToken cancellationToken)
    {
        const string sql = """
            select count(*)
            from workout_sessions
            where user_id = @UserId
              and status = 'completed'
              and session_date >= date_sub(curdate(), interval weekday(curdate()) day);
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        return await connection.ExecuteScalarAsync<int>(new CommandDefinition(
            sql, new { UserId = userId }, cancellationToken: cancellationToken));
    }

    public async Task<IReadOnlyList<WorkoutHistoryRecord>> GetHistoryAsync(
        long userId, int limit, int offset, CancellationToken cancellationToken)
    {
        const string sql = """
            select
                s.id as SessionId,
                s.session_date as SessionDate,
                s.primary_goal as PrimaryGoal,
                s.status as Status,
                s.planned_duration_minutes as PlannedDurationMinutes,
                s.actual_duration_minutes as ActualDurationMinutes,
                (select count(*) from workout_exercises we where we.session_id = s.id) as ExerciseCount
            from workout_sessions s
            where s.user_id = @UserId
            order by s.session_date desc, s.id desc
            limit @Limit offset @Offset;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        var items = await connection.QueryAsync<WorkoutHistoryRecord>(new CommandDefinition(
            sql, new { UserId = userId, Limit = limit, Offset = offset },
            cancellationToken: cancellationToken));
        return items.ToList();
    }

    public async Task<long> CreateSessionAsync(
        long userId,
        string primaryGoal,
        string sessionOrder,
        int plannedDurationMinutes,
        string fatigueMode,
        IReadOnlyList<PlannedWorkoutExercise> exercises,
        CancellationToken cancellationToken)
    {
        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        using var transaction = await ((MySqlConnector.MySqlConnection)connection).BeginTransactionAsync(cancellationToken);

        const string sessionSql = """
            insert into workout_sessions (
                user_id,
                template_id,
                session_date,
                session_order,
                primary_goal,
                status,
                planned_duration_minutes,
                fatigue_mode
            ) values (
                @UserId,
                null,
                current_date(),
                @SessionOrder,
                @PrimaryGoal,
                'planned',
                @PlannedDurationMinutes,
                @FatigueMode
            );
            select last_insert_id();
            """;

        var sessionId = await connection.ExecuteScalarAsync<long>(new CommandDefinition(
            sessionSql,
            new
            {
                UserId = userId,
                SessionOrder = sessionOrder,
                PrimaryGoal = primaryGoal,
                PlannedDurationMinutes = plannedDurationMinutes,
                FatigueMode = fatigueMode
            },
            transaction: transaction,
            cancellationToken: cancellationToken));

        const string warmupSql = """
            insert into warmup_blocks (session_id, warmup_type, duration_minutes, items_json)
            values (@SessionId, 'general', 5, cast(@ItemsJson as json));
            """;

        await connection.ExecuteAsync(new CommandDefinition(
            warmupSql,
            new
            {
                SessionId = sessionId,
                ItemsJson = "[\"快走 3 分钟\",\"动态活动 2 分钟\"]"
            },
            transaction: transaction,
            cancellationToken: cancellationToken));

        if (sessionOrder is "cardio_first" or "standalone_cardio")
        {
            const string insertPreCardioSql = """
                insert into cardio_blocks (
                    session_id,
                    timing,
                    machine_type,
                    duration_minutes,
                    intensity_mode,
                    intensity_target,
                    completed
                ) values (
                    @SessionId,
                    @Timing,
                    'treadmill',
                    @DurationMinutes,
                    @IntensityMode,
                    @IntensityTarget,
                    0
                );
                """;

            await connection.ExecuteAsync(new CommandDefinition(
                insertPreCardioSql,
                new
                {
                    SessionId = sessionId,
                    Timing = sessionOrder == "cardio_first" ? "pre_strength" : "standalone",
                    DurationMinutes = primaryGoal == "endurance" ? 20 : 15,
                    IntensityMode = primaryGoal == "endurance" ? "steady" : "easy",
                    IntensityTarget = primaryGoal == "endurance" ? "conversational" : "light"
                },
                transaction: transaction,
                cancellationToken: cancellationToken));
        }

        if (sessionOrder == "strength_first" && primaryGoal is "muscle_gain" or "fat_loss" or "maintenance")
        {
            const string insertPostCardioSql = """
                insert into cardio_blocks (
                    session_id,
                    timing,
                    machine_type,
                    duration_minutes,
                    intensity_mode,
                    intensity_target,
                    completed
                ) values (
                    @SessionId,
                    'post_strength',
                    'treadmill',
                    @DurationMinutes,
                    @IntensityMode,
                    @IntensityTarget,
                    0
                );
                """;

            await connection.ExecuteAsync(new CommandDefinition(
                insertPostCardioSql,
                new
                {
                    SessionId = sessionId,
                    DurationMinutes = primaryGoal == "fat_loss" ? 20 : 12,
                    IntensityMode = "steady",
                    IntensityTarget = primaryGoal == "fat_loss" ? "moderate" : "light"
                },
                transaction: transaction,
                cancellationToken: cancellationToken));
        }

        const string exerciseSql = """
            insert into workout_exercises (
                session_id,
                exercise_id,
                order_index,
                exercise_role,
                target_sets,
                target_rep_min,
                target_rep_max,
                suggested_weight_kg,
                suggested_weight_label,
                weight_system,
                rest_strategy,
                rest_seconds,
                interval_task_json,
                tempo_hint,
                is_optional,
                substitution_candidates_json
            ) values (
                @SessionId,
                @ExerciseId,
                @OrderIndex,
                @ExerciseRole,
                @TargetSets,
                @TargetRepMin,
                @TargetRepMax,
                @SuggestedWeightKg,
                @SuggestedWeightLabel,
                @WeightSystem,
                @RestStrategy,
                @RestSeconds,
                null,
                null,
                0,
                null
            );
            """;

        var order = 1;
        foreach (var exercise in exercises)
        {
            await connection.ExecuteAsync(new CommandDefinition(
                exerciseSql,
                new
                {
                    SessionId = sessionId,
                    ExerciseId = exercise.ExerciseId,
                    OrderIndex = order++,
                    exercise.ExerciseRole,
                    exercise.TargetSets,
                    exercise.TargetRepMin,
                    exercise.TargetRepMax,
                    exercise.SuggestedWeightKg,
                    exercise.SuggestedWeightLabel,
                    exercise.WeightSystem,
                    exercise.RestStrategy,
                    exercise.RestSeconds
                },
                transaction: transaction,
                cancellationToken: cancellationToken));
        }

        await transaction.CommitAsync(cancellationToken);
        return sessionId;
    }

    public async Task<bool> SessionBelongsToUserAsync(long userId, long sessionId, CancellationToken cancellationToken)
    {
        const string sql = """
            select count(1)
            from workout_sessions
            where id = @SessionId and user_id = @UserId;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        var count = await connection.ExecuteScalarAsync<int>(new CommandDefinition(
            sql,
            new { UserId = userId, SessionId = sessionId },
            cancellationToken: cancellationToken));

        return count > 0;
    }

    public async Task StartSessionAsync(long userId, long sessionId, CancellationToken cancellationToken)
    {
        const string sql = """
            update workout_sessions
            set status = 'in_progress'
            where id = @SessionId and user_id = @UserId;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await connection.ExecuteAsync(new CommandDefinition(sql, new { UserId = userId, SessionId = sessionId }, cancellationToken: cancellationToken));
    }

    public async Task DeleteSessionAsync(long userId, long sessionId, CancellationToken cancellationToken)
    {
        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        using var transaction = await ((MySqlConnector.MySqlConnection)connection).BeginTransactionAsync(cancellationToken);

        const string deleteSetsSql = """
            delete ws
            from workout_sets ws
            inner join workout_exercises we on we.id = ws.workout_exercise_id
            inner join workout_sessions s on s.id = we.session_id
            where s.id = @SessionId and s.user_id = @UserId;
            """;

        const string deleteExercisesSql = """
            delete we
            from workout_exercises we
            inner join workout_sessions s on s.id = we.session_id
            where s.id = @SessionId and s.user_id = @UserId;
            """;

        const string deleteWarmupSql = """
            delete wb
            from warmup_blocks wb
            inner join workout_sessions s on s.id = wb.session_id
            where s.id = @SessionId and s.user_id = @UserId;
            """;

        const string deleteCardioSql = """
            delete cb
            from cardio_blocks cb
            inner join workout_sessions s on s.id = cb.session_id
            where s.id = @SessionId and s.user_id = @UserId;
            """;

        const string deleteSessionSql = """
            delete from workout_sessions
            where id = @SessionId and user_id = @UserId;
            """;

        await connection.ExecuteAsync(new CommandDefinition(deleteSetsSql, new { UserId = userId, SessionId = sessionId }, transaction: transaction, cancellationToken: cancellationToken));
        await connection.ExecuteAsync(new CommandDefinition(deleteExercisesSql, new { UserId = userId, SessionId = sessionId }, transaction: transaction, cancellationToken: cancellationToken));
        await connection.ExecuteAsync(new CommandDefinition(deleteWarmupSql, new { UserId = userId, SessionId = sessionId }, transaction: transaction, cancellationToken: cancellationToken));
        await connection.ExecuteAsync(new CommandDefinition(deleteCardioSql, new { UserId = userId, SessionId = sessionId }, transaction: transaction, cancellationToken: cancellationToken));
        await connection.ExecuteAsync(new CommandDefinition(deleteSessionSql, new { UserId = userId, SessionId = sessionId }, transaction: transaction, cancellationToken: cancellationToken));

        await transaction.CommitAsync(cancellationToken);
    }

    public async Task CompleteSessionAsync(
        long userId,
        long sessionId,
        int? actualDurationMinutes,
        CancellationToken cancellationToken)
    {
        const string sql = """
            update workout_sessions
            set
                status = 'completed',
                actual_duration_minutes = @ActualDurationMinutes
            where id = @SessionId and user_id = @UserId;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await connection.ExecuteAsync(new CommandDefinition(
            sql,
            new { UserId = userId, SessionId = sessionId, ActualDurationMinutes = actualDurationMinutes },
            cancellationToken: cancellationToken));
    }

    public async Task AddSetAsync(long sessionId, WorkoutSetRecordRequest request, CancellationToken cancellationToken)
    {
        const string sql = """
            insert into workout_sets (
                workout_exercise_id,
                set_index,
                target_reps,
                actual_reps,
                actual_weight_kg,
                bar_weight_kg,
                plate_detail_json,
                rpe,
                effort_label,
                started_at,
                ended_at,
                completed,
                pain_flag
            )
            select
                @WorkoutExerciseId,
                @SetIndex,
                @TargetReps,
                @ActualReps,
                @ActualWeightKg,
                @BarWeightKg,
                cast(@PlateDetailJson as json),
                @Rpe,
                @EffortLabel,
                utc_timestamp(),
                utc_timestamp(),
                @Completed,
                @PainFlag
            from dual
            where exists (
                select 1
                from workout_exercises we
                where we.id = @WorkoutExerciseId
                  and we.session_id = @SessionId
            );
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await connection.ExecuteAsync(new CommandDefinition(
            sql,
            new
            {
                SessionId = sessionId,
                request.WorkoutExerciseId,
                request.SetIndex,
                request.TargetReps,
                request.ActualReps,
                request.ActualWeightKg,
                request.BarWeightKg,
                PlateDetailJson = JsonSerializer.Serialize(request.PlateDetail),
                request.Rpe,
                request.EffortLabel,
                request.Completed,
                request.PainFlag
            },
            cancellationToken: cancellationToken));
    }

    public async Task ReplaceExerciseAsync(long sessionId, ReplaceExerciseRequest request, CancellationToken cancellationToken)
    {
        const string sql = """
            update workout_exercises
            set exercise_id = @TargetExerciseId
            where id = @WorkoutExerciseId and session_id = @SessionId;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await connection.ExecuteAsync(new CommandDefinition(
            sql,
            new { SessionId = sessionId, request.WorkoutExerciseId, request.TargetExerciseId },
            cancellationToken: cancellationToken));
    }

    public async Task MarkExerciseSkippedAsync(long sessionId, SkipExerciseRequest request, CancellationToken cancellationToken)
    {
        const string sql = """
            insert into workout_sets (
                workout_exercise_id,
                set_index,
                target_reps,
                actual_reps,
                actual_weight_kg,
                bar_weight_kg,
                plate_detail_json,
                rpe,
                effort_label,
                started_at,
                ended_at,
                completed,
                pain_flag,
                notes
            )
            select
                @WorkoutExerciseId,
                0,
                null,
                null,
                null,
                null,
                cast(null as json),
                null,
                null,
                utc_timestamp(),
                utc_timestamp(),
                0,
                @PainFlag,
                @Notes
            from dual
            where exists (
                select 1
                from workout_exercises we
                where we.id = @WorkoutExerciseId
                  and we.session_id = @SessionId
            );
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await connection.ExecuteAsync(new CommandDefinition(
            sql,
            new
            {
                SessionId = sessionId,
                request.WorkoutExerciseId,
                PainFlag = string.Equals(request.Reason, "pain_flag", StringComparison.OrdinalIgnoreCase),
                Notes = request.Reason
            },
            cancellationToken: cancellationToken));
    }

    public async Task UpsertCardioAsync(long sessionId, CardioRecordRequest request, CancellationToken cancellationToken)
    {
        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);

        if (request.CardioBlockId.HasValue)
        {
            const string updateSql = """
                update cardio_blocks
                set
                    duration_minutes = @DurationMinutes,
                    intensity_mode = @IntensityMode,
                    completed = @Completed
                where id = @CardioBlockId and session_id = @SessionId;
                """;

            await connection.ExecuteAsync(new CommandDefinition(
                updateSql,
                new
                {
                    request.CardioBlockId,
                    SessionId = sessionId,
                    request.DurationMinutes,
                    request.IntensityMode,
                    request.Completed
                },
                cancellationToken: cancellationToken));

            return;
        }

        const string insertSql = """
            insert into cardio_blocks (
                session_id,
                timing,
                machine_type,
                duration_minutes,
                intensity_mode,
                completed
            ) values (
                @SessionId,
                'post_strength',
                'treadmill',
                @DurationMinutes,
                @IntensityMode,
                @Completed
            );
            """;

        await connection.ExecuteAsync(new CommandDefinition(
            insertSql,
            new
            {
                SessionId = sessionId,
                request.DurationMinutes,
                request.IntensityMode,
                request.Completed
            },
            cancellationToken: cancellationToken));
    }
}
