using System.Security.Claims;
using System.Text.Json;
using FitFlow.Api.Features.Equipment;
using FitFlow.Api.Features.Equipment.Contracts;
using FitFlow.Api.Features.Onboarding.Contracts;
using FitFlow.Api.Features.Users;
using FitFlow.Api.Features.Workouts;
using FitFlow.Api.Infrastructure.Auth;
using FitFlow.Api.Infrastructure.Contracts;
using FitFlow.Api.Infrastructure.Modules;
using Microsoft.AspNetCore.Authorization;

namespace FitFlow.Api.Features.Onboarding;

public sealed class OnboardingModule : IApiModule
{
    public void RegisterServices(IServiceCollection services, IConfiguration configuration)
    {
    }

    public void MapEndpoints(IEndpointRouteBuilder app)
    {
        app.MapGet("/api/onboarding", [Authorize] async (
            ClaimsPrincipal user,
            UsersRepository usersRepository,
            EquipmentRepository equipmentRepository,
            CancellationToken cancellationToken) =>
        {
            var userId = user.GetCurrentUserId();
            if (userId <= 0)
            {
                return ApiErrorResponses.Unauthorized();
            }

            var profile = await usersRepository.GetProfileAsync(userId, cancellationToken);
            if (profile is null)
            {
                return ApiErrorResponses.NotFound("profile not found");
            }

            var hasEquipment = (await equipmentRepository.GetByUserIdAsync(userId, cancellationToken)).Count > 0;
            var response = new OnboardingStateResponse(
                CalculateCurrentStep(profile, hasEquipment),
                profile.ProfileCompleted,
                new OnboardingSnapshot(
                    profile.Goal,
                    profile.ExperienceLevel,
                    profile.DaysPerWeek,
                    profile.SessionMinutes,
                    profile.TrainingScene,
                    hasEquipment));

            return Results.Json(ApiResponse<OnboardingStateResponse>.Ok(response));
        });

        app.MapPut("/api/onboarding/step", [Authorize] async (
            ClaimsPrincipal user,
            OnboardingStepRequest request,
            UsersRepository usersRepository,
            EquipmentRepository equipmentRepository,
            CancellationToken cancellationToken) =>
        {
            var userId = user.GetCurrentUserId();
            if (userId <= 0)
            {
                return ApiErrorResponses.Unauthorized();
            }

            switch (request.Step)
            {
                case 1:
                    await usersRepository.SaveProfileAsync(userId, new UserProfileUpdateModel
                    {
                        Goal = GetString(request.Payload, "goal")
                    }, cancellationToken);
                    break;
                case 2:
                    await usersRepository.SaveProfileAsync(userId, new UserProfileUpdateModel
                    {
                        ExperienceLevel = GetString(request.Payload, "experience_level")
                    }, cancellationToken);
                    break;
                case 3:
                    await usersRepository.SaveProfileAsync(userId, new UserProfileUpdateModel
                    {
                        DaysPerWeek = GetInt(request.Payload, "days_per_week")
                    }, cancellationToken);
                    break;
                case 4:
                    await usersRepository.SaveProfileAsync(userId, new UserProfileUpdateModel
                    {
                        TrainingScene = GetString(request.Payload, "training_scene"),
                        SessionMinutes = GetInt(request.Payload, "session_minutes"),
                        PreferredSessionOrder = GetString(request.Payload, "preferred_session_order")
                    }, cancellationToken);
                    break;
                case 5:
                    await equipmentRepository.ReplaceAsync(
                        userId,
                        JsonSerializer.Deserialize<List<UpsertEquipmentItem>>(request.Payload.GetProperty("equipment").GetRawText()) ?? [],
                        cancellationToken);
                    break;
                case 6:
                    await usersRepository.SaveProfileAsync(userId, new UserProfileUpdateModel
                    {
                        Limitations = GetStringArray(request.Payload, "limitations")
                    }, cancellationToken);
                    break;
                case 7:
                    await usersRepository.SaveProfileAsync(userId, new UserProfileUpdateModel
                    {
                        PrimaryFocus = GetStringArray(request.Payload, "primary_focus"),
                        SecondaryFocus = GetStringArray(request.Payload, "secondary_focus"),
                        DislikedExercises = GetStringArray(request.Payload, "disliked_exercises"),
                        CardioPreference = GetString(request.Payload, "cardio_preference")
                    }, cancellationToken);
                    break;
                case 8:
                    await usersRepository.SaveProfileAsync(userId, new UserProfileUpdateModel
                    {
                        Gender = GetString(request.Payload, "gender"),
                        Age = GetInt(request.Payload, "age"),
                        HeightCm = GetDecimal(request.Payload, "height_cm"),
                        WeightKg = GetDecimal(request.Payload, "weight_kg")
                    }, cancellationToken);
                    break;
                default:
                    return ApiErrorResponses.BadRequest("unsupported step");
            }

            return Results.Json(ApiResponse<object>.Ok(new { saved = true, step = request.Step }));
        });

        app.MapPost("/api/onboarding/complete", [Authorize] async (
            ClaimsPrincipal user,
            UsersRepository usersRepository,
            WorkoutPlannerService workoutPlannerService,
            CancellationToken cancellationToken) =>
        {
            var userId = user.GetCurrentUserId();
            if (userId <= 0)
            {
                return ApiErrorResponses.Unauthorized();
            }

            var profile = await usersRepository.GetProfileAsync(userId, cancellationToken);
            if (profile is null || !profile.ProfileCompleted)
            {
                return ApiErrorResponses.BadRequest("profile is incomplete");
            }

            try
            {
                var sessionId = await workoutPlannerService.GenerateTodayAsync(userId, "normal", false, cancellationToken);
                return Results.Json(ApiResponse<OnboardingCompleteResponse>.Ok(
                    new OnboardingCompleteResponse(true, sessionId)));
            }
            catch (InvalidOperationException ex)
            {
                return ApiErrorResponses.BadRequest(ex.Message);
            }
        });
    }

    private static int CalculateCurrentStep(UserProfileRecord profile, bool hasEquipment)
    {
        if (string.IsNullOrWhiteSpace(profile.Goal)) return 1;
        if (string.IsNullOrWhiteSpace(profile.ExperienceLevel)) return 2;
        if (!profile.DaysPerWeek.HasValue) return 3;
        if (!profile.SessionMinutes.HasValue || string.IsNullOrWhiteSpace(profile.TrainingScene)) return 4;
        if (!hasEquipment) return 5;
        if (string.IsNullOrWhiteSpace(profile.LimitationsJson) || profile.LimitationsJson == "[]") return 6;
        if (string.IsNullOrWhiteSpace(profile.PrimaryFocusJson) || profile.PrimaryFocusJson == "[]") return 7;
        if (string.IsNullOrWhiteSpace(profile.Gender) && !profile.Age.HasValue) return 8;
        return 9;
    }

    private static string? GetString(JsonElement element, string propertyName) =>
        element.TryGetProperty(propertyName, out var value) ? value.GetString() : null;

    private static int? GetInt(JsonElement element, string propertyName) =>
        element.TryGetProperty(propertyName, out var value) && value.ValueKind != JsonValueKind.Null
            ? value.GetInt32()
            : null;

    private static decimal? GetDecimal(JsonElement element, string propertyName) =>
        element.TryGetProperty(propertyName, out var value) && value.ValueKind != JsonValueKind.Null
            ? value.GetDecimal()
            : null;

    private static string[]? GetStringArray(JsonElement element, string propertyName) =>
        element.TryGetProperty(propertyName, out var value) && value.ValueKind == JsonValueKind.Array
            ? value.EnumerateArray().Select(x => x.GetString()).Where(x => !string.IsNullOrWhiteSpace(x)).Cast<string>().ToArray()
            : null;
}
