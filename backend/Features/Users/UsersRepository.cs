using Dapper;
using FitFlow.Api.Features.Users.Contracts;
using FitFlow.Api.Infrastructure.Persistence;
using FitFlow.Api.Infrastructure.Serialization;

namespace FitFlow.Api.Features.Users;

public sealed class UsersRepository(IFitFlowDbConnectionFactory connectionFactory)
{
    public async Task<UserProfileRecord?> GetProfileAsync(long userId, CancellationToken cancellationToken)
    {
        const string sql = """
            select
                u.id as UserId,
                u.status as Status,
                up.goal as Goal,
                up.experience_level as ExperienceLevel,
                up.days_per_week as DaysPerWeek,
                up.session_minutes as SessionMinutes,
                up.training_scene as TrainingScene,
                up.preferred_session_order as PreferredSessionOrder,
                up.gender as Gender,
                up.age as Age,
                up.height_cm as HeightCm,
                up.weight_kg as WeightKg,
                cast(up.limitations_json as char) as LimitationsJson,
                cast(up.primary_focus_json as char) as PrimaryFocusJson,
                cast(up.secondary_focus_json as char) as SecondaryFocusJson,
                cast(up.disliked_exercises_json as char) as DislikedExercisesJson,
                up.cardio_preference as CardioPreference,
                up.profile_completed as ProfileCompleted
            from users u
            left join user_profiles up on up.user_id = u.id
            where u.id = @UserId
            limit 1;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        return await connection.QuerySingleOrDefaultAsync<UserProfileRecord>(
            new CommandDefinition(sql, new { UserId = userId }, cancellationToken: cancellationToken));
    }

    public async Task UpdateProfileAsync(long userId, UpdateUserProfileRequest request, CancellationToken cancellationToken)
    {
        await SaveProfileAsync(userId, new UserProfileUpdateModel
        {
            Goal = request.Goal,
            ExperienceLevel = request.ExperienceLevel,
            DaysPerWeek = request.DaysPerWeek,
            SessionMinutes = request.SessionMinutes,
            TrainingScene = request.TrainingScene,
            PreferredSessionOrder = request.PreferredSessionOrder,
            Gender = request.Gender,
            Age = request.Age,
            HeightCm = request.HeightCm,
            WeightKg = request.WeightKg,
            Limitations = request.Limitations,
            PrimaryFocus = request.PrimaryFocus,
            SecondaryFocus = request.SecondaryFocus,
            DislikedExercises = request.DislikedExercises,
            CardioPreference = request.CardioPreference
        }, cancellationToken);
    }

    public async Task SaveProfileAsync(long userId, UserProfileUpdateModel update, CancellationToken cancellationToken)
    {
        var current = await GetProfileAsync(userId, cancellationToken);
        if (current is null)
        {
            throw new InvalidOperationException("profile not found");
        }

        var merged = new
        {
            UserId = userId,
            Goal = update.Goal ?? current.Goal,
            ExperienceLevel = update.ExperienceLevel ?? current.ExperienceLevel,
            DaysPerWeek = update.DaysPerWeek ?? current.DaysPerWeek,
            SessionMinutes = update.SessionMinutes ?? current.SessionMinutes,
            TrainingScene = update.TrainingScene ?? current.TrainingScene,
            PreferredSessionOrder = update.PreferredSessionOrder ?? current.PreferredSessionOrder,
            Gender = update.Gender ?? current.Gender,
            Age = update.Age ?? current.Age,
            HeightCm = update.HeightCm ?? current.HeightCm,
            WeightKg = update.WeightKg ?? current.WeightKg,
            LimitationsJson = JsonArraySerializer.Serialize(update.Limitations ?? JsonArraySerializer.Deserialize(current.LimitationsJson)),
            PrimaryFocusJson = JsonArraySerializer.Serialize(update.PrimaryFocus ?? JsonArraySerializer.Deserialize(current.PrimaryFocusJson)),
            SecondaryFocusJson = JsonArraySerializer.Serialize(update.SecondaryFocus ?? JsonArraySerializer.Deserialize(current.SecondaryFocusJson)),
            DislikedExercisesJson = JsonArraySerializer.Serialize(update.DislikedExercises ?? JsonArraySerializer.Deserialize(current.DislikedExercisesJson)),
            CardioPreference = update.CardioPreference ?? current.CardioPreference
        };

        const string sql = """
            update user_profiles
            set
                goal = @Goal,
                experience_level = @ExperienceLevel,
                days_per_week = @DaysPerWeek,
                session_minutes = @SessionMinutes,
                training_scene = @TrainingScene,
                preferred_session_order = @PreferredSessionOrder,
                gender = @Gender,
                age = @Age,
                height_cm = @HeightCm,
                weight_kg = @WeightKg,
                limitations_json = cast(@LimitationsJson as json),
                primary_focus_json = cast(@PrimaryFocusJson as json),
                secondary_focus_json = cast(@SecondaryFocusJson as json),
                disliked_exercises_json = cast(@DislikedExercisesJson as json),
                cardio_preference = @CardioPreference,
                profile_completed = @ProfileCompleted
            where user_id = @UserId;
            """;

        using var connection = await connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await connection.ExecuteAsync(new CommandDefinition(
            sql,
            new
            {
                merged.UserId,
                merged.Goal,
                merged.ExperienceLevel,
                merged.DaysPerWeek,
                merged.SessionMinutes,
                merged.TrainingScene,
                merged.PreferredSessionOrder,
                merged.Gender,
                merged.Age,
                merged.HeightCm,
                merged.WeightKg,
                merged.LimitationsJson,
                merged.PrimaryFocusJson,
                merged.SecondaryFocusJson,
                merged.DislikedExercisesJson,
                merged.CardioPreference,
                ProfileCompleted = IsProfileComplete(
                    merged.Goal,
                    merged.ExperienceLevel,
                    merged.DaysPerWeek,
                    merged.SessionMinutes,
                    merged.TrainingScene)
            },
            cancellationToken: cancellationToken));
    }

    private static bool IsProfileComplete(
        string? goal,
        string? experienceLevel,
        int? daysPerWeek,
        int? sessionMinutes,
        string? trainingScene) =>
        !string.IsNullOrWhiteSpace(goal)
        && !string.IsNullOrWhiteSpace(experienceLevel)
        && daysPerWeek.HasValue
        && sessionMinutes.HasValue
        && !string.IsNullOrWhiteSpace(trainingScene);
}
