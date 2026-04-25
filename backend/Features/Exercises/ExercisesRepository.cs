using Dapper;
using FitFlow.Api.Infrastructure.Persistence;

namespace FitFlow.Api.Features.Exercises;

public sealed class ExercisesRepository(IFitFlowDbConnectionFactory connectionFactory)
{
    public async Task<IReadOnlyList<ExerciseListRecord>> ListAsync(
        string? movementPattern, string? difficultyLevel, CancellationToken cancellationToken)
    {
        var sql = """
            select
                id,
                name,
                slug,
                movement_pattern as MovementPattern,
                difficulty_level as DifficultyLevel,
                cast(required_equipment_json as char) as RequiredEquipmentJson
            from exercises
            where status = 'active'
            """;

        var parameters = new DynamicParameters();

        if (!string.IsNullOrWhiteSpace(movementPattern))
        {
            sql += " and movement_pattern = @MovementPattern";
            parameters.Add("MovementPattern", movementPattern);
        }

        if (!string.IsNullOrWhiteSpace(difficultyLevel))
        {
            sql += " and difficulty_level = @DifficultyLevel";
            parameters.Add("DifficultyLevel", difficultyLevel);
        }

        sql += " order by movement_pattern, name;";

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        var items = await connection.QueryAsync<ExerciseListRecord>(new CommandDefinition(
            sql, parameters, cancellationToken: cancellationToken));
        return items.ToList();
    }

    public async Task<ExerciseDetailRecord?> GetByIdAsync(long exerciseId, CancellationToken cancellationToken)
    {
        const string sql = """
            select
                id,
                name,
                slug,
                movement_pattern as MovementPattern,
                difficulty_level as DifficultyLevel,
                instruction_summary as InstructionSummary
            from exercises
            where id = @ExerciseId
            limit 1;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        return await connection.QuerySingleOrDefaultAsync<ExerciseDetailRecord>(new CommandDefinition(
            sql,
            new { ExerciseId = exerciseId },
            cancellationToken: cancellationToken));
    }

    public async Task<IReadOnlyList<ExerciseSubstitutionRecord>> GetSubstitutionsAsync(long exerciseId, CancellationToken cancellationToken)
    {
        const string sql = """
            select
                e.id as ExerciseId,
                e.name as Name,
                r.reason as Reason,
                r.priority as Priority
            from exercise_substitution_rules r
            inner join exercises e on e.id = r.target_exercise_id
            where r.source_exercise_id = @ExerciseId
            order by r.priority asc, e.id asc;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        var items = await connection.QueryAsync<ExerciseSubstitutionRecord>(new CommandDefinition(
            sql,
            new { ExerciseId = exerciseId },
            cancellationToken: cancellationToken));

        return items.ToList();
    }
}
