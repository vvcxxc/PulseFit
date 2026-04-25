using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Options;

namespace FitFlow.Api.Features.Auth;

public sealed class DevelopmentWeChatAuthService(
    IHostEnvironment environment,
    IOptions<WeChatOptions> options) : IWeChatAuthService
{
    private readonly IHostEnvironment _environment = environment;
    private readonly WeChatOptions _options = options.Value;

    public Task<string> ResolveOpenIdAsync(string code, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(code))
        {
            throw new InvalidOperationException("code is required");
        }

        if (_environment.IsDevelopment() && _options.UseMockOpenIdInDevelopment)
        {
            var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(code));
            return Task.FromResult($"mock_{Convert.ToHexString(bytes)[..24].ToLowerInvariant()}");
        }

        throw new NotSupportedException("WeChat openid exchange is not configured yet.");
    }
}
