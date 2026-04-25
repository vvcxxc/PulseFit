namespace FitFlow.Api.Infrastructure.Modules;

public interface IApiModule
{
    void RegisterServices(IServiceCollection services, IConfiguration configuration);

    void MapEndpoints(IEndpointRouteBuilder app);
}
