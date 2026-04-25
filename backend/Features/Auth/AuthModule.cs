using FitFlow.Api.Features.Auth.Contracts;
using FitFlow.Api.Infrastructure.Auth;
using FitFlow.Api.Infrastructure.Contracts;
using FitFlow.Api.Infrastructure.Modules;

namespace FitFlow.Api.Features.Auth;

public sealed class AuthModule : IApiModule
{
    public void RegisterServices(IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<WeChatOptions>(configuration.GetSection(WeChatOptions.SectionName));
        services.AddSingleton<IWeChatAuthService, DevelopmentWeChatAuthService>();
        services.AddSingleton<AuthRepository>();
    }

    public void MapEndpoints(IEndpointRouteBuilder app)
    {
        app.MapPost("/api/auth/wechat-login", async (
            WeChatLoginRequest request,
            IWeChatAuthService weChatAuthService,
            AuthRepository repository,
            ITokenService tokenService,
            CancellationToken cancellationToken) =>
        {
            if (string.IsNullOrWhiteSpace(request.Code))
            {
                return ApiErrorResponses.BadRequest("code is required");
            }

            try
            {
                const string provider = "wechat_miniapp";
                var openId = await weChatAuthService.ResolveOpenIdAsync(request.Code, cancellationToken);
                var existingUser = await repository.FindByOpenIdAsync(provider, openId, cancellationToken);

                var isNewUser = existingUser is null;
                var userId = existingUser?.UserId ?? await repository.CreateUserAsync(provider, openId, cancellationToken);

                await repository.TouchLoginAsync(userId, cancellationToken);

                var response = new WeChatLoginResponse(
                    tokenService.CreateToken(userId),
                    userId,
                    isNewUser,
                    existingUser?.ProfileCompleted ?? false);

                return Results.Json(ApiResponse<WeChatLoginResponse>.Ok(response));
            }
            catch (NotSupportedException ex)
            {
                return Results.Json(
                    ApiResponse<object>.Fail(5000, ex.Message),
                    statusCode: StatusCodes.Status500InternalServerError);
            }
        });
    }
}
