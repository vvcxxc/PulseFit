namespace FitFlow.Api.Features.Auth;

public sealed class AuthUserRecord
{
    public long UserId { get; init; }

    public bool? ProfileCompleted { get; init; }
}
