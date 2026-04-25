namespace FitFlow.Api.Features.Users.Contracts;

public sealed record CurrentUserResponse(
    long UserId,
    string Status,
    bool ProfileCompleted);
