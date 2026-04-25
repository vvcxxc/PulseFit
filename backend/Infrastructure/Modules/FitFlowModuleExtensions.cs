using FitFlow.Api.Features.Auth;
using FitFlow.Api.Features.Equipment;
using FitFlow.Api.Features.Exercises;
using FitFlow.Api.Features.Progression;
using FitFlow.Api.Features.Onboarding;
using FitFlow.Api.Features.Users;
using FitFlow.Api.Features.Workouts;
using FitFlow.Api.Features.Health;
using FitFlow.Api.Infrastructure.Persistence;

namespace FitFlow.Api.Infrastructure.Modules;

public static class FitFlowModuleExtensions
{
    private static readonly IApiModule[] Modules =
    [
        new HealthModule(),
        new AuthModule(),
        new OnboardingModule(),
        new UsersModule(),
        new EquipmentModule(),
        new WorkoutsModule(),
        new ProgressionModule(),
        new ExercisesModule()
    ];

    public static IServiceCollection AddFitFlowModules(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.AddSingleton<IFitFlowDbConnectionFactory, MySqlDbConnectionFactory>();

        foreach (var module in Modules)
        {
            module.RegisterServices(services, configuration);
        }

        return services;
    }

    public static IEndpointRouteBuilder MapFitFlowEndpoints(this IEndpointRouteBuilder app)
    {
        foreach (var module in Modules)
        {
            module.MapEndpoints(app);
        }

        return app;
    }
}
