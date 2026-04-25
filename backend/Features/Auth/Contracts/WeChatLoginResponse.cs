namespace FitFlow.Api.Features.Auth.Contracts;

public sealed record WeChatLoginResponse(
    string Token,
    long UserId,
    bool IsNewUser,
    bool ProfileCompleted);
