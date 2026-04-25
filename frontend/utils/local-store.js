const exerciseData = require("../data/exercises.json");
const templates = require("../data/templates.json");

const EXERCISES = exerciseData.exercises;
const SUBSTITUTION_RULES = exerciseData.substitutionRules;

const KEYS = {
  profile: "localProfile",
  equipment: "localEquipment",
  todayWorkout: "localTodayWorkout",
  history: "localWorkoutHistory",
  progression: "localProgressionMap",
  weekCount: "localCompletedThisWeek",
  setRecords: "localSetRecords"
};

function read(key) {
  return wx.getStorageSync(key) || null;
}

function write(key, value) {
  wx.setStorageSync(key, value);
  return value;
}

function ok(data) {
  return Promise.resolve({ status: "ok", data });
}

function fail(statusCode, message) {
  return Promise.reject({ statusCode, data: { message } });
}

function parseSessionId(url) {
  const m = url.match(/\/api\/workouts\/(\d+)\//);
  return m ? Number(m[1]) : null;
}

function parseIdFromEnd(url) {
  const m = url.match(/\/(\d+)$/);
  return m ? Number(m[1]) : null;
}

function localRequest(options) {
  const url = options.url || "";
  const method = (options.method || "GET").toUpperCase();
  const data = options.data || {};

  if (url.includes("/api/auth/wechat-login")) {
    return ok({ token: "local-token", user_id: "local-user" });
  }

  if (url.includes("/api/users/profile")) {
    if (method === "PUT") return handleSaveProfile(data);
    return handleGetProfile();
  }

  if (url.match(/\/api\/equipment$/)) {
    if (method === "PUT") return handleSaveEquipment(data);
    return handleGetEquipment();
  }

  if (url.includes("/api/workouts/generate")) {
    return handleGenerateWorkout(data);
  }

  if (url.includes("/api/workouts/today")) {
    return handleGetTodayWorkout();
  }

  if (url.match(/\/api\/workouts\/history/)) {
    return handleGetHistory();
  }

  if (url.includes("/start")) {
    return handleStartWorkout(parseSessionId(url));
  }
  if (url.includes("/sets")) {
    return handleRecordSet(parseSessionId(url), data);
  }
  if (url.includes("/skip-exercise")) {
    return handleSkipExercise(parseSessionId(url), data);
  }
  if (url.includes("/replace-exercise")) {
    return handleReplaceExercise(parseSessionId(url), data);
  }
  if (url.includes("/cardio")) {
    return handleRecordCardio(parseSessionId(url), data);
  }
  if (url.includes("/complete")) {
    return handleCompleteWorkout(parseSessionId(url), data);
  }

  if (url.includes("/substitutions")) {
    const eid = url.match(/\/api\/exercises\/(\d+)\/substitutions/);
    return handleGetSubstitutions(eid ? Number(eid[1]) : 0);
  }

  if (url.match(/\/api\/exercises\/\d+$/)) {
    return handleGetExerciseDetail(parseIdFromEnd(url));
  }

  if (url.match(/\/api\/workouts\/\d+$/)) {
    return handleGetWorkoutDetail(parseIdFromEnd(url));
  }

  return fail(404, "Local mode: unhandled route " + url);
}

function handleGetProfile() {
  const profile = read(KEYS.profile);
  if (!profile) return ok({ profileCompleted: false });
  return ok({ ...profile, profileCompleted: true });
}

function handleSaveProfile(data) {
  const existing = read(KEYS.profile) || {};
  const merged = { ...existing, ...data, profileCompleted: true };
  write(KEYS.profile, merged);
  return ok({ saved: true });
}

function handleGetEquipment() {
  const equipment = read(KEYS.equipment);
  if (!equipment) {
    return ok([{ equipmentType: "bodyweight", available: true }]);
  }
  return ok(equipment);
}

function handleSaveEquipment(data) {
  write(KEYS.equipment, data.items || data);
  return ok({ saved: true });
}

function handleGetTodayWorkout() {
  const workout = read(KEYS.todayWorkout);
  if (!workout) return fail(404, "No workout for today");
  return ok(workout);
}

function handleStartWorkout(sessionId) {
  const workout = read(KEYS.todayWorkout);
  if (!workout) return fail(404, "No workout");
  workout.status = "in_progress";
  write(KEYS.todayWorkout, workout);
  return ok({ sessionId: workout.sessionId, status: "in_progress" });
}

function handleRecordSet(sessionId, data) {
  const records = read(KEYS.setRecords) || {};
  const key = String(sessionId);
  if (!records[key]) records[key] = [];
  records[key].push(data);
  write(KEYS.setRecords, records);
  return ok({ saved: true });
}

function handleSkipExercise(sessionId, data) {
  const records = read(KEYS.setRecords) || {};
  const key = String(sessionId);
  if (!records[key]) records[key] = [];
  records[key].push({ ...data, skipped: true, actualReps: 0 });
  write(KEYS.setRecords, records);
  return ok({ saved: true, workoutExerciseId: data.workoutExerciseId, reason: data.reason });
}

function handleReplaceExercise(sessionId, data) {
  const workout = read(KEYS.todayWorkout);
  if (!workout) return fail(404, "No workout");

  const newExercise = EXERCISES.find((e) => e.id === data.newExerciseId);
  if (!newExercise) return fail(404, "Exercise not found");

  const target = workout.exercises.find((e) => e.workoutExerciseId === data.workoutExerciseId);
  if (target) {
    target.exerciseId = newExercise.id;
    target.name = newExercise.name;
    target.restStrategy = newExercise.defaultIntervalStrategy;
    target.restSeconds = newExercise.defaultRestSeconds || 60;
  }

  write(KEYS.todayWorkout, workout);
  return ok(workout);
}

function handleRecordCardio(sessionId, data) {
  const workout = read(KEYS.todayWorkout);
  if (!workout) return fail(404, "No workout");

  if (workout.cardioBlocks && workout.cardioBlocks.length > 0) {
    const block = workout.cardioBlocks.find((b) => !b.completed) || workout.cardioBlocks[0];
    block.completed = true;
    block.durationMinutes = data.durationMinutes || block.durationMinutes;
  }

  write(KEYS.todayWorkout, workout);
  return ok({ saved: true });
}

function handleCompleteWorkout(sessionId, data) {
  const workout = read(KEYS.todayWorkout);
  if (!workout) return fail(404, "No workout");

  workout.status = "completed";
  write(KEYS.todayWorkout, workout);

  const history = read(KEYS.history) || [];
  history.unshift({
    sessionId: workout.sessionId,
    primaryGoal: workout.primaryGoal,
    sessionOrder: workout.sessionOrder,
    plannedDurationMinutes: workout.plannedDurationMinutes,
    exerciseCount: workout.exerciseCount,
    status: "completed",
    completedAt: new Date().toISOString(),
    exercises: workout.exercises
  });
  if (history.length > 200) history.length = 200;
  write(KEYS.history, history);

  const weekData = getCompletedThisWeek();
  weekData.count += 1;
  write(KEYS.weekCount, weekData);

  const progressionUpdates = buildProgressionUpdates(workout);
  return ok({ saved: true, status: "completed", progressionUpdates });
}

function handleGetExerciseDetail(exerciseId) {
  const ex = EXERCISES.find((e) => e.id === exerciseId);
  if (!ex) return fail(404, "Exercise not found");
  return ok({
    id: ex.id,
    name: ex.name,
    slug: ex.slug,
    movementPattern: ex.movementPattern,
    difficultyLevel: ex.difficultyLevel,
    instructionSummary: ex.instructionSummary,
    primaryMuscles: ex.primaryMuscles,
    secondaryMuscles: ex.secondaryMuscles,
    requiredEquipment: ex.requiredEquipment
  });
}

function handleGetSubstitutions(exerciseId) {
  const source = EXERCISES.find((e) => e.id === exerciseId);
  if (!source) return ok([]);

  const rules = SUBSTITUTION_RULES.filter((r) => r.sourceSlug === source.slug);
  const results = rules.map((rule) => {
    const target = EXERCISES.find((e) => e.slug === rule.targetSlug);
    if (!target) return null;
    return {
      exerciseId: target.id,
      name: target.name,
      reason: rule.reason,
      priority: rule.priority
    };
  }).filter(Boolean);

  const samePattern = EXERCISES.filter(
    (e) => e.movementPattern === source.movementPattern && e.id !== source.id
  ).slice(0, 3).map((e) => ({
    exerciseId: e.id,
    name: e.name,
    reason: "same_pattern",
    priority: 2
  }));

  const seen = new Set(results.map((r) => r.exerciseId));
  samePattern.forEach((s) => {
    if (!seen.has(s.exerciseId)) results.push(s);
  });

  return ok(results);
}

function handleGetHistory() {
  const history = read(KEYS.history) || [];
  return ok(history);
}

function handleGetWorkoutDetail(sessionId) {
  const today = read(KEYS.todayWorkout);
  if (today && today.sessionId === sessionId) return ok(today);

  const history = read(KEYS.history) || [];
  const item = history.find((h) => h.sessionId === sessionId);
  if (item) return ok(item);

  return fail(404, "Workout not found");
}

// ----- Workout generation -----

function handleGenerateWorkout(data) {
  const profile = read(KEYS.profile);
  if (!profile) return fail(400, "Profile not set");

  const equipment = read(KEYS.equipment) || [{ equipmentType: "bodyweight", available: true }];
  const fatigueMode = data.fatigueMode || data.FatigueMode || "normal";
  const forceRegenerate = data.forceRegenerate || data.ForceRegenerate || false;

  const goal = profile.goal || profile.primaryGoal || "maintenance";
  const experience = profile.experienceLevel || profile.experience || "beginner";
  const daysPerWeek = Number(profile.daysPerWeek) || 3;
  const sessionMinutes = Number(profile.sessionMinutes) || 45;
  const preferredOrder = profile.preferredSessionOrder || profile.sessionOrder || "auto";
  const limitations = profile.limitations || [];

  const sessionOrder = resolveSessionOrder(goal, preferredOrder);
  const patterns = resolvePatterns(goal, experience, daysPerWeek);

  const availableTypes = new Set(["bodyweight"]);
  (Array.isArray(equipment) ? equipment : []).forEach((item) => {
    if (item.available !== false) availableTypes.add(item.equipmentType || item);
  });

  const previousExerciseIds = [];
  if (forceRegenerate) {
    const today = read(KEYS.todayWorkout);
    if (today && today.exercises) {
      today.exercises.forEach((e) => previousExerciseIds.push(e.exerciseId));
    }
  }

  const maxExercises = fatigueMode === "time_limited" ? Math.min(3, patterns.length) : patterns.length;
  const selectedExercises = [];
  const progressionMap = read(KEYS.progression) || {};

  for (let i = 0; i < patterns.length && selectedExercises.length < maxExercises; i++) {
    const pattern = patterns[i];
    let candidates = EXERCISES.filter((e) =>
      e.movementPattern === pattern &&
      e.requiredEquipment.some((eq) => availableTypes.has(eq)) &&
      !limitations.some((lim) => (e.contraindications || []).includes(lim))
    );

    if (candidates.length === 0) continue;

    let selectable = forceRegenerate
      ? candidates.filter((c) => !previousExerciseIds.includes(c.id))
      : candidates;
    if (selectable.length === 0) selectable = candidates;

    const pick = selectable[Math.floor(Math.random() * selectable.length)];

    let targetSets = selectedExercises.length === 0 ? 4 : 3;
    if (fatigueMode === "tired") targetSets = Math.max(2, targetSets - 1);
    else if (fatigueMode === "time_limited") targetSets = Math.max(2, targetSets - (selectedExercises.length === 0 ? 1 : 0));
    else if (fatigueMode === "pain_caution") targetSets = Math.max(2, targetSets - 1);

    const isIsolation = ["shoulder_isolation", "core", "arm_isolation", "glute_isolation"].includes(pattern);
    let targetRepMin = isIsolation ? 10 : 8;
    let targetRepMax = isIsolation ? 15 : 12;
    if (fatigueMode === "pain_caution") { targetRepMin += 2; targetRepMax += 2; }

    const role = selectedExercises.length === 0 ? "main_lift"
      : selectedExercises.length < 3 ? "secondary_lift" : "accessory";

    const prog = progressionMap[pick.id];
    const suggestedWeightKg = prog?.nextWeightKg ?? null;
    const suggestedWeightLabel = prog?.nextWeightLabel || "";

    selectedExercises.push({
      exerciseId: pick.id,
      name: pick.name,
      role,
      targetSets,
      targetRepMin,
      targetRepMax,
      suggestedWeightKg,
      suggestedWeightLabel,
      restStrategy: pick.defaultIntervalStrategy,
      restSeconds: Math.max(60, pick.defaultRestSeconds || 60)
    });
  }

  const sessionId = Date.now();

  const matchedTemplate = templates.find(
    (t) => t.goal === goal && t.experienceLevel === experience && t.daysPerWeek === daysPerWeek
  );
  const duration = matchedTemplate?.defaultDurationMinutes || sessionMinutes;
  const supportsPostCardio = matchedTemplate?.supportsPostCardio || false;

  const cardioBlocks = [];
  if (supportsPostCardio && sessionOrder === "cardio_first") {
    cardioBlocks.push({
      cardioBlockId: sessionId + 1,
      timing: "pre_strength",
      machineType: "treadmill",
      durationMinutes: 10,
      intensityMode: "steady",
      intensityTarget: "conversational",
      completed: false
    });
  } else if (supportsPostCardio) {
    cardioBlocks.push({
      cardioBlockId: sessionId + 1,
      timing: "post_strength",
      machineType: "treadmill",
      durationMinutes: 10,
      intensityMode: "steady",
      intensityTarget: "conversational",
      completed: false
    });
  }

  const workout = {
    sessionId,
    status: "planned",
    primaryGoal: goal,
    sessionOrder,
    plannedDurationMinutes: duration,
    warmupEnabled: true,
    warmup: {
      enabled: true,
      warmupBlockId: null,
      warmupType: null,
      durationMinutes: 5,
      items: []
    },
    cardioBlocks,
    exerciseCount: selectedExercises.length,
    exercises: selectedExercises.map((item, index) => ({
      workoutExerciseId: sessionId * 100 + index,
      ...item
    }))
  };

  write(KEYS.todayWorkout, workout);
  return ok(workout);
}

function resolveSessionOrder(goal, preferred) {
  if (preferred !== "auto") {
    if (goal === "muscle_gain" && preferred === "cardio_first") return "strength_first";
    return preferred;
  }
  return goal === "endurance" ? "cardio_first" : "strength_first";
}

function resolvePatterns(goal, experience, daysPerWeek) {
  let matching = templates.filter(
    (t) => t.goal === goal && t.experienceLevel === experience && t.daysPerWeek === daysPerWeek
  );

  if (matching.length === 0) {
    matching = templates.filter(
      (t) => t.goal === goal && t.experienceLevel === "beginner" && t.daysPerWeek === daysPerWeek
    );
  }

  if (matching.length === 0) {
    matching = templates.filter((t) => t.goal === goal && t.daysPerWeek === daysPerWeek);
  }

  if (matching.length > 0) {
    const weekData = getCompletedThisWeek();
    const dayIndex = weekData.count % matching.length;
    return matching[dayIndex].targetPatterns;
  }

  if (daysPerWeek >= 4) {
    return ["horizontal_push", "horizontal_pull", "vertical_push", "vertical_pull", "shoulder_isolation"];
  }
  if (goal === "endurance") {
    return ["cardio", "horizontal_push", "horizontal_pull", "core"];
  }
  return ["horizontal_push", "horizontal_pull", "knee_dominant", "core"];
}

function getCompletedThisWeek() {
  const data = read(KEYS.weekCount) || { count: 0, weekStart: "" };
  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const weekStart = monday.toISOString().split("T")[0];

  if (data.weekStart !== weekStart) {
    return { count: 0, weekStart };
  }
  return data;
}

function buildProgressionUpdates(workout) {
  const records = read(KEYS.setRecords) || {};
  const sessionRecords = records[String(workout.sessionId)] || [];
  const progressionMap = read(KEYS.progression) || {};
  const updates = [];

  (workout.exercises || []).forEach((ex) => {
    const exRecords = sessionRecords.filter(
      (r) => r.workoutExerciseId === ex.workoutExerciseId && !r.skipped
    );
    if (exRecords.length === 0) return;

    const hasPain = exRecords.some((r) => r.painFlag);
    const allMetTarget = exRecords.every((r) => (r.actualReps || 0) >= (ex.targetRepMax || 12));
    const failCount = exRecords.filter((r) => (r.actualReps || 0) < (ex.targetRepMin || 8)).length;

    const isBodyweight = EXERCISES.find((e) => e.id === ex.exerciseId)
      ?.supportedWeightSystems?.includes("bodyweight") &&
      !EXERCISES.find((e) => e.id === ex.exerciseId)
        ?.supportedWeightSystems?.includes("fixed_weight");

    let nextAction = "keep_weight";
    let nextWeightKg = ex.suggestedWeightKg;
    let nextRepTarget = `${ex.targetRepMin}-${ex.targetRepMax}`;

    if (isBodyweight) {
      if (allMetTarget && !hasPain) {
        nextAction = "increase_reps";
        nextRepTarget = `${ex.targetRepMin + 1}-${ex.targetRepMax + 1}`;
      } else if (failCount >= 2 || hasPain) {
        nextAction = "decrease_reps";
        nextRepTarget = `${Math.max(3, ex.targetRepMin - 1)}-${Math.max(5, ex.targetRepMax - 1)}`;
      }
    } else {
      const currentWeight = exRecords[0]?.actualWeightKg ?? ex.suggestedWeightKg ?? 0;
      if (allMetTarget && !hasPain) {
        nextAction = "increase_weight";
        nextWeightKg = currentWeight + 2.5;
      } else if (failCount >= 2 || hasPain) {
        nextAction = "decrease_weight";
        nextWeightKg = Math.max(0, currentWeight - 2.5);
      } else {
        nextWeightKg = currentWeight;
      }
    }

    progressionMap[ex.exerciseId] = {
      nextWeightKg,
      nextRepTarget,
      nextAction,
      nextWeightLabel: nextAction === "increase_weight" ? `${nextWeightKg} kg` : ""
    };

    updates.push({
      exerciseId: ex.exerciseId,
      exerciseName: ex.name,
      nextAction,
      nextWeightKg,
      nextRepTarget
    });
  });

  write(KEYS.progression, progressionMap);
  return updates;
}

module.exports = { localRequest };
