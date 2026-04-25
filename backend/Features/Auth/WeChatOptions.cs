namespace FitFlow.Api.Features.Auth;

public sealed class WeChatOptions
{
    public const string SectionName = "WeChat";

    public string AppId { get; set; } = string.Empty;

    public string AppSecret { get; set; } = string.Empty;

    public bool UseMockOpenIdInDevelopment { get; set; }
}
