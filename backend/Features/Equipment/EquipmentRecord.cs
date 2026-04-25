namespace FitFlow.Api.Features.Equipment;

public sealed class EquipmentRecord
{
    public long Id { get; init; }
    public long UserId { get; init; }
    public string EquipmentType { get; init; } = string.Empty;
    public string? EquipmentSubtype { get; init; }
    public string? Name { get; init; }
    public bool Available { get; init; }
    public int Quantity { get; init; }
    public string WeightSystem { get; init; } = string.Empty;
    public decimal? MinWeightKg { get; init; }
    public decimal? MaxWeightKg { get; init; }
    public decimal? WeightStepKg { get; init; }
    public bool MicroStepSupported { get; init; }
    public decimal? BarWeightKg { get; init; }
    public string? PlateInventoryJson { get; init; }
    public string? MetadataJson { get; init; }
}
