using MySqlConnector;

namespace FitFlow.Api.Infrastructure.Persistence;

public static class DatabaseInitializer
{
    public static async Task EnsureDatabaseAsync(IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("FitFlowDb")
            ?? throw new InvalidOperationException("Missing connection string: FitFlowDb");

        var builder = new MySqlConnectionStringBuilder(connectionString);
        var databaseName = builder.Database;
        builder.Database = string.Empty;

        await using var connection = new MySqlConnection(builder.ConnectionString);
        await connection.OpenAsync();

        await using var checkCmd = connection.CreateCommand();
        checkCmd.CommandText = $"SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = @db";
        checkCmd.Parameters.AddWithValue("@db", databaseName);
        var exists = await checkCmd.ExecuteScalarAsync();

        if (exists is not null)
        {
            await using var existingDbConnection = new MySqlConnection(connectionString);
            await existingDbConnection.OpenAsync();
            await RunOptionalSeedUpsertAsync(existingDbConnection);
            return;
        }

        Console.WriteLine($"Database '{databaseName}' not found. Creating...");

        await using var createCmd = connection.CreateCommand();
        createCmd.CommandText = $"CREATE DATABASE `{databaseName}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci";
        await createCmd.ExecuteNonQueryAsync();

        await using var dbConnection = new MySqlConnection(connectionString);
        await dbConnection.OpenAsync();

        var schemaPath = Path.Combine(AppContext.BaseDirectory, "..", "..", "..", "docs", "schema.sql");
        if (!File.Exists(schemaPath))
            schemaPath = Path.Combine(Directory.GetCurrentDirectory(), "docs", "schema.sql");
        if (!File.Exists(schemaPath))
            schemaPath = Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "..", "..", "..", "..", "docs", "schema.sql"));

        if (File.Exists(schemaPath))
        {
            Console.WriteLine("Running schema.sql...");
            var schemaSql = await File.ReadAllTextAsync(schemaPath);
            await ExecuteStatements(dbConnection, schemaSql);
        }
        else
        {
            Console.WriteLine($"Warning: schema.sql not found, tried: {schemaPath}");
            return;
        }

        var seedPath = Path.Combine(Path.GetDirectoryName(schemaPath)!, "..", "backend", "sql", "seed-data.sql");
        if (!File.Exists(seedPath))
            seedPath = Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "..", "..", "..", "sql", "seed-data.sql"));

        if (File.Exists(seedPath))
        {
            Console.WriteLine("Running seed-data.sql...");
            var seedSql = await File.ReadAllTextAsync(seedPath);
            await ExecuteStatements(dbConnection, seedSql);
        }

        await RunOptionalSeedUpsertAsync(dbConnection);

        Console.WriteLine($"Database '{databaseName}' initialized successfully.");
    }

    private static async Task RunOptionalSeedUpsertAsync(MySqlConnection dbConnection)
    {
        var seedUpsertPath = Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "..", "..", "..", "sql", "seed-upsert.sql"));
        if (!File.Exists(seedUpsertPath))
            seedUpsertPath = Path.Combine(Directory.GetCurrentDirectory(), "backend", "sql", "seed-upsert.sql");

        if (!File.Exists(seedUpsertPath))
            return;

        Console.WriteLine("Running seed-upsert.sql...");
        var seedUpsertSql = await File.ReadAllTextAsync(seedUpsertPath);
        await ExecuteStatements(dbConnection, seedUpsertSql);
    }

    private static async Task ExecuteStatements(MySqlConnection connection, string sql)
    {
        await using var cmd = connection.CreateCommand();
        cmd.CommandText = sql;
        await cmd.ExecuteNonQueryAsync();
    }
}
