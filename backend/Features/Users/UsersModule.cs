using System.Security.Claims;
using System.Text.Json;
using FitFlow.Api.Features.Users.Contracts;
using FitFlow.Api.Infrastructure.Auth;
using FitFlow.Api.Infrastructure.Contracts;
using FitFlow.Api.Infrastructure.Modules;
using Microsoft.AspNetCore.Authorization;

namespace FitFlow.Api.Features.Users;

public sealed class UsersModule : IApiModule
{
    public void RegisterServices(IServiceCollection services, IConfiguration configuration)
    {
        services.AddSingleton<UsersRepository>();
    }

    public void MapEndpoints(IEndpointRouteBuilder app)
    {
        app.MapGet("/api/users/me", [Authorize] async (
            ClaimsPrincipal user,
            UsersRepository repository,
            CancellationToken cancellationToken) =>
        {
            var userId = user.GetCurrentUserId();
            if (userId <= 0)
            {
                return ApiErrorResponses.Unauthorized();
            }

            var profile = await repository.GetProfileAsync(userId, cancellationToken);
            if (profile is null)
            {
                return ApiErrorResponses.NotFound("user not found");
            }

            var response = new CurrentUserResponse(
                profile.UserId,
                profile.Status ?? "active",
                profile.ProfileCompleted);

            return Results.Json(ApiResponse<CurrentUserResponse>.Ok(response));
        });

        app.MapGet("/api/users/profile", [Authorize] async (
            ClaimsPrincipal user,
            UsersRepository repository,
            CancellationToken cancellationToken) =>
        {
            var userId = user.GetCurrentUserId();
            if (userId <= 0)
            {
                return ApiErrorResponses.Unauthorized();
            }

            var profile = await repository.GetProfileAsync(userId, cancellationToken);
            if (profile is null)
            {
                return ApiErrorResponses.NotFound("profile not found");
            }

            return Results.Json(ApiResponse<UserProfileResponse>.Ok(MapProfile(profile)));
        });

        app.MapPut("/api/users/profile", [Authorize] async (
            ClaimsPrincipal user,
            UpdateUserProfileRequest request,
            UsersRepository repository,
            CancellationToken cancellationToken) =>
        {
            var userId = user.GetCurrentUserId();
            if (userId <= 0)
            {
                return ApiErrorResponses.Unauthorized();
            }

            await repository.UpdateProfileAsync(userId, request, cancellationToken);
            var profile = await repository.GetProfileAsync(userId, cancellationToken);

            return Results.Json(ApiResponse<UserProfileResponse>.Ok(MapProfile(profile!)));
        });
    }

    private static UserProfileResponse MapProfile(UserProfileRecord profile) =>
        new(
            profile.UserId,
            profile.Goal,
            profile.ExperienceLevel,
            profile.DaysPerWeek,
            profile.SessionMinutes,
            profile.TrainingScene,
            profile.PreferredSessionOrder,
            profile.Gender,
            profile.Age,
            profile.HeightCm,
            profile.WeightKg,
            DeserializeArray(profile.LimitationsJson),
            DeserializeArray(profile.PrimaryFocusJson),
            DeserializeArray(profile.SecondaryFocusJson),
            DeserializeArray(profile.DislikedExercisesJson),
            profile.CardioPreference,
            profile.ProfileCompleted);

    private static string[] DeserializeArray(string? json) =>
        string.IsNullOrWhiteSpace(json)
            ? []
            : JsonSerializer.Deserialize<string[]>(json) ?? [];
}
