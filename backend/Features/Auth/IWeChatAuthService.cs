namespace FitFlow.Api.Features.Auth;

public interface IWeChatAuthService
{
    Task<string> ResolveOpenIdAsync(string code, CancellationToken cancellationToken = default);
}
