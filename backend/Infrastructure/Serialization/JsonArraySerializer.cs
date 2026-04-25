using System.Text.Json;

namespace FitFlow.Api.Infrastructure.Serialization;

public static class JsonArraySerializer
{
    public static string Serialize(string[]? values) => JsonSerializer.Serialize(values ?? []);

    public static string[] Deserialize(string? json) =>
        string.IsNullOrWhiteSpace(json)
            ? []
            : JsonSerializer.Deserialize<string[]>(json) ?? [];
}
