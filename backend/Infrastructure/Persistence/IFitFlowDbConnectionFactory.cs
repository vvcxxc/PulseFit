using System.Data;

namespace FitFlow.Api.Infrastructure.Persistence;

public interface IFitFlowDbConnectionFactory
{
    Task<IDbConnection> CreateOpenConnectionAsync(CancellationToken cancellationToken = default);
}
