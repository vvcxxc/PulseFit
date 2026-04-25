namespace FitFlow.Api.Features.Health.Contracts;

public sealed record HealthResponse(string Status, string Application, DateTimeOffset Timestamp);
