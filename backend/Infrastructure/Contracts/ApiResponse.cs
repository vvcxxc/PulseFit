namespace FitFlow.Api.Infrastructure.Contracts;

public sealed record ApiResponse<T>(int Code, string Message, T? Data)
{
    public static ApiResponse<T> Ok(T data) => new(0, "ok", data);

    public static ApiResponse<T> Fail(int code, string message) => new(code, message, default);
}
