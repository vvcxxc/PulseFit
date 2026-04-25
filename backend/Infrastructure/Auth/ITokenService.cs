namespace FitFlow.Api.Infrastructure.Auth;

public interface ITokenService
{
    string CreateToken(long userId);
}
