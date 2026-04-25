using System.Security.Claims;
using System.Text.Json;
using FitFlow.Api.Features.Equipment.Contracts;
using FitFlow.Api.Infrastructure.Auth;
using FitFlow.Api.Infrastructure.Contracts;
using FitFlow.Api.Infrastructure.Modules;
using Microsoft.AspNetCore.Authorization;

namespace FitFlow.Api.Features.Equipment;

public sealed class EquipmentModule : IApiModule
{
    public void RegisterServices(IServiceCollection services, IConfiguration configuration)
    {
        services.AddSingleton<EquipmentRepository>();
    }

    public void MapEndpoints(IEndpointRouteBuilder app)
    {
        app.MapGet("/api/equipment", [Authorize] async (
            ClaimsPrincipal user,
            EquipmentRepository repository,
            CancellationToken cancellationToken) =>
        {
            var userId = user.GetCurrentUserId();
            if (userId <= 0)
            {
                return ApiErrorResponses.Unauthorized();
            }

            var items = await repository.GetByUserIdAsync(userId, cancellationToken);
            var response = items.Select(x => new EquipmentResponse(
                x.Id,
                x.EquipmentType,
                x.EquipmentSubtype,
                x.Name,
                x.Available,
                x.Quantity,
                x.WeightSystem,
                x.MinWeightKg,
                x.MaxWeightKg,
                x.WeightStepKg,
                x.MicroStepSupported,
                x.BarWeightKg,
                DeserializeMap<int>(x.PlateInventoryJson),
                DeserializeMap<object?>(x.MetadataJson))).ToArray();

            return Results.Json(ApiResponse<EquipmentResponse[]>.Ok(response));
        });

        app.MapPut("/api/equipment", [Authorize] async (
            ClaimsPrincipal user,
            UpsertEquipmentRequest request,
            EquipmentRepository repository,
            CancellationToken cancellationToken) =>
        {
            var userId = user.GetCurrentUserId();
            if (userId <= 0)
            {
                return ApiErrorResponses.Unauthorized();
            }

            await repository.ReplaceAsync(userId, request.Items, cancellationToken);
            var items = await repository.GetByUserIdAsync(userId, cancellationToken);
            var response = items.Select(x => new EquipmentResponse(
                x.Id,
                x.EquipmentType,
                x.EquipmentSubtype,
                x.Name,
                x.Available,
                x.Quantity,
                x.WeightSystem,
                x.MinWeightKg,
                x.MaxWeightKg,
                x.WeightStepKg,
                x.MicroStepSupported,
                x.BarWeightKg,
                DeserializeMap<int>(x.PlateInventoryJson),
                DeserializeMap<object?>(x.MetadataJson))).ToArray();

            return Results.Json(ApiResponse<EquipmentResponse[]>.Ok(response));
        });
    }

    private static Dictionary<string, T>? DeserializeMap<T>(string? json) =>
        string.IsNullOrWhiteSpace(json)
            ? null
            : JsonSerializer.Deserialize<Dictionary<string, T>>(json);
}
