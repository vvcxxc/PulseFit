namespace FitFlow.Api.Infrastructure.Contracts;

public static class ApiErrorResponses
{
    public static IResult BadRequest(string message) =>
        Results.Json(ApiResponse<object>.Fail(4001, message), statusCode: StatusCodes.Status400BadRequest);

    public static IResult Unauthorized(string message = "unauthorized") =>
        Results.Json(ApiResponse<object>.Fail(4002, message), statusCode: StatusCodes.Status401Unauthorized);

    public static IResult NotFound(string message = "not_found") =>
        Results.Json(ApiResponse<object>.Fail(4004, message), statusCode: StatusCodes.Status404NotFound);
}
