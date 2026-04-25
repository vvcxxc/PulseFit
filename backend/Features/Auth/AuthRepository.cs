using Dapper;
using FitFlow.Api.Infrastructure.Persistence;

namespace FitFlow.Api.Features.Auth;

public sealed class AuthRepository(IFitFlowDbConnectionFactory connectionFactory)
{
    public async Task<AuthUserRecord?> FindByOpenIdAsync(string provider, string openId, CancellationToken cancellationToken)
    {
        const string sql = """
            select
                u.id as UserId,
                up.profile_completed as ProfileCompleted
            from user_auth ua
            inner join users u on u.id = ua.user_id
            left join user_profiles up on up.user_id = u.id
            where ua.provider = @Provider and ua.openid = @OpenId
            limit 1;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        return await connection.QuerySingleOrDefaultAsync<AuthUserRecord>(new CommandDefinition(
            sql,
            new { Provider = provider, OpenId = openId },
            cancellationToken: cancellationToken));
    }

    public async Task<long> CreateUserAsync(string provider, string openId, CancellationToken cancellationToken)
    {
        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        using var transaction = await ((MySqlConnector.MySqlConnection)connection).BeginTransactionAsync(cancellationToken);

        const string insertUserSql = "insert into users (status) values ('active'); select last_insert_id();";
        var userId = await connection.ExecuteScalarAsync<long>(new CommandDefinition(
            insertUserSql,
            transaction: transaction,
            cancellationToken: cancellationToken));

        const string insertAuthSql = """
            insert into user_auth (user_id, provider, openid, last_login_at)
            values (@UserId, @Provider, @OpenId, utc_timestamp());
            """;

        const string insertProfileSql = """
            insert into user_profiles (user_id, profile_completed)
            values (@UserId, 0);
            """;

        await connection.ExecuteAsync(new CommandDefinition(
            insertAuthSql,
            new { UserId = userId, Provider = provider, OpenId = openId },
            transaction: transaction,
            cancellationToken: cancellationToken));

        await connection.ExecuteAsync(new CommandDefinition(
            insertProfileSql,
            new { UserId = userId },
            transaction: transaction,
            cancellationToken: cancellationToken));

        await transaction.CommitAsync(cancellationToken);
        return userId;
    }

    public async Task TouchLoginAsync(long userId, CancellationToken cancellationToken)
    {
        const string sql = """
            update user_auth
            set last_login_at = utc_timestamp()
            where user_id = @UserId;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await connection.ExecuteAsync(new CommandDefinition(
            sql,
            new { UserId = userId },
            cancellationToken: cancellationToken));
    }
}
