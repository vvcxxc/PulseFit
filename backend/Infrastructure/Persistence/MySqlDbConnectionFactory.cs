using System.Data;
using MySqlConnector;

namespace FitFlow.Api.Infrastructure.Persistence;

public sealed class MySqlDbConnectionFactory(IConfiguration configuration) : IFitFlowDbConnectionFactory
{
    private readonly string _connectionString = configuration.GetConnectionString("FitFlowDb")
        ?? throw new InvalidOperationException("Missing connection string: FitFlowDb");

    public async Task<IDbConnection> CreateOpenConnectionAsync(CancellationToken cancellationToken = default)
    {
        var connection = new MySqlConnection(_connectionString);
        await connection.OpenAsync(cancellationToken);
        return connection;
    }
}
