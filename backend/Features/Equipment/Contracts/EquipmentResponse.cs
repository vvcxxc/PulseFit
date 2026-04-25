namespace FitFlow.Api.Features.Equipment.Contracts;

public sealed record EquipmentResponse(
    long Id,
    string EquipmentType,
    string? EquipmentSubtype,
    string? Name,
    bool Available,
    int Quantity,
    string WeightSystem,
    decimal? MinWeightKg,
    decimal? MaxWeightKg,
    decimal? WeightStepKg,
    bool MicroStepSupported,
    decimal? BarWeightKg,
    Dictionary<string, int>? PlateInventory,
    Dictionary<string, object?>? Metadata);
