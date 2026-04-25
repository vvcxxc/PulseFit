using System.Text.Json;
using Dapper;
using FitFlow.Api.Features.Equipment.Contracts;
using FitFlow.Api.Infrastructure.Persistence;

namespace FitFlow.Api.Features.Equipment;

public sealed class EquipmentRepository(IFitFlowDbConnectionFactory connectionFactory)
{
    public async Task<IReadOnlyList<EquipmentRecord>> GetByUserIdAsync(long userId, CancellationToken cancellationToken)
    {
        const string sql = """
            select
                id,
                user_id as UserId,
                equipment_type as EquipmentType,
                equipment_subtype as EquipmentSubtype,
                name,
                available,
                quantity,
                weight_system as WeightSystem,
                min_weight_kg as MinWeightKg,
                max_weight_kg as MaxWeightKg,
                weight_step_kg as WeightStepKg,
                micro_step_supported as MicroStepSupported,
                bar_weight_kg as BarWeightKg,
                cast(plate_inventory_json as char) as PlateInventoryJson,
                cast(metadata_json as char) as MetadataJson
            from user_equipment
            where user_id = @UserId
            order by id;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        var items = await connection.QueryAsync<EquipmentRecord>(new CommandDefinition(
            sql,
            new { UserId = userId },
            cancellationToken: cancellationToken));

        return items.ToList();
    }

    public async Task ReplaceAsync(long userId, IReadOnlyList<UpsertEquipmentItem> items, CancellationToken cancellationToken)
    {
        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        using var transaction = await ((MySqlConnector.MySqlConnection)connection).BeginTransactionAsync(cancellationToken);

        await connection.ExecuteAsync(new CommandDefinition(
            "delete from user_equipment where user_id = @UserId;",
            new { UserId = userId },
            transaction: transaction,
            cancellationToken: cancellationToken));

        const string insertSql = """
            insert into user_equipment (
                user_id,
                equipment_type,
                equipment_subtype,
                name,
                available,
                quantity,
                weight_system,
                min_weight_kg,
                max_weight_kg,
                weight_step_kg,
                micro_step_supported,
                bar_weight_kg,
                plate_inventory_json,
                metadata_json
            ) values (
                @UserId,
                @EquipmentType,
                @EquipmentSubtype,
                @Name,
                @Available,
                @Quantity,
                @WeightSystem,
                @MinWeightKg,
                @MaxWeightKg,
                @WeightStepKg,
                @MicroStepSupported,
                @BarWeightKg,
                cast(@PlateInventoryJson as json),
                cast(@MetadataJson as json)
            );
            """;

        foreach (var item in items)
        {
            await connection.ExecuteAsync(new CommandDefinition(
                insertSql,
                new
                {
                    UserId = userId,
                    item.EquipmentType,
                    item.EquipmentSubtype,
                    item.Name,
                    item.Available,
                    item.Quantity,
                    item.WeightSystem,
                    item.MinWeightKg,
                    item.MaxWeightKg,
                    item.WeightStepKg,
                    item.MicroStepSupported,
                    item.BarWeightKg,
                    PlateInventoryJson = JsonSerializer.Serialize(item.PlateInventory),
                    MetadataJson = JsonSerializer.Serialize(item.Metadata)
                },
                transaction: transaction,
                cancellationToken: cancellationToken));
        }

        await transaction.CommitAsync(cancellationToken);
    }
}
