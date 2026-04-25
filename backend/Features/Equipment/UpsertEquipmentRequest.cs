using FitFlow.Api.Features.Equipment.Contracts;

namespace FitFlow.Api.Features.Equipment;

public sealed record UpsertEquipmentRequest(List<UpsertEquipmentItem> Items);
