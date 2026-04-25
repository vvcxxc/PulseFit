const STORAGE_KEY = "activeWorkoutSession";

function buildSessionState(workout) {
  const cardioBlocks = workout?.cardioBlocks || [];
  const hasPreStrengthCardio = cardioBlocks.some((item) => item.timing === "pre_strength" && !item.completed);
  const hasStandaloneCardio = cardioBlocks.some((item) => item.timing === "standalone" && !item.completed);
  const exercises = (workout?.exercises || []).map((exercise) => ({
    workoutExerciseId: exercise.workoutExerciseId,
    exerciseId: exercise.exerciseId,
    name: exercise.name,
    role: exercise.role,
    targetSets: exercise.targetSets,
    targetRepMin: exercise.targetRepMin,
    targetRepMax: exercise.targetRepMax,
    suggestedWeightKg: exercise.suggestedWeightKg,
    suggestedWeightLabel: exercise.suggestedWeightLabel,
    restStrategy: exercise.restStrategy || "rest_only",
    restSeconds: exercise.restSeconds || 45,
    completedSets: [],
    skipped: false,
    draft: null
  }));

  return {
    sessionId: workout?.sessionId || 0,
    primaryGoal: workout?.primaryGoal || "maintenance",
    sessionOrder: workout?.sessionOrder || "strength_first",
    plannedDurationMinutes: workout?.plannedDurationMinutes || 45,
    warmupEnabled: !!workout?.warmupEnabled,
    cardioBlocks,
    warmup: {
      ...(workout?.warmup || { enabled: !!workout?.warmupEnabled, items: [] }),
      completedSteps: []
    },
    status: workout?.status || "planned",
    phase: hasPreStrengthCardio || hasStandaloneCardio
      ? "cardio"
      : (workout?.warmupEnabled ? "warmup" : "exercise"),
    startedAt: "",
    startedWarmup: false,
    preCardioCompleted: false,
    setInProgress: false,
    restCountdown: null,
    currentExerciseIndex: 0,
    currentSetIndex: 0,
    completedExerciseCount: 0,
    completedSetCount: 0,
    exercises,
    cardio: {
      completed: false,
      durationMinutes: workout?.cardioBlocks?.[0]?.durationMinutes || 20,
      intensityMode: workout?.cardioBlocks?.[0]?.intensityMode || "steady"
    },
    summary: {
      actualDurationMinutes: 0
    }
  };
}

function getSessionState() {
  return wx.getStorageSync(STORAGE_KEY) || null;
}

function saveSessionState(state) {
  wx.setStorageSync(STORAGE_KEY, state);
  return state;
}

function clearSessionState() {
  wx.removeStorageSync(STORAGE_KEY);
}

function startSession(state) {
  const hasPreStrengthCardio = state.cardioBlocks?.some((item) => item.timing === "pre_strength" && !item.completed);
  const hasStandaloneCardio = state.cardioBlocks?.some((item) => item.timing === "standalone" && !item.completed);
  const nextState = {
    ...state,
    status: "in_progress",
    phase: hasPreStrengthCardio || hasStandaloneCardio
      ? "cardio"
      : (state.warmupEnabled && !state.startedWarmup ? "warmup" : "exercise"),
    startedAt: state.startedAt || new Date().toISOString()
  };

  return saveSessionState(nextState);
}

function getCurrentExercise(state) {
  return state?.exercises?.[state.currentExerciseIndex] || null;
}

function getCurrentSetNumber(state) {
  return (state?.currentSetIndex || 0) + 1;
}

function recordCompletedSet(state, payload) {
  const nextState = clone(state);
  const exercise = getCurrentExercise(nextState);

  if (!exercise) {
    return nextState;
  }

  exercise.completedSets.push(payload);
  nextState.completedSetCount += 1;
  nextState.setInProgress = false;

  if (exercise.completedSets.length >= exercise.targetSets) {
    nextState.completedExerciseCount += 1;
    nextState.currentExerciseIndex += 1;
    nextState.currentSetIndex = 0;
    nextState.restCountdown = null;
    nextState.phase = hasNextExercise(nextState)
      ? "exercise"
      : (hasCardio(nextState) ? "cardio" : "summary");
  } else {
    nextState.currentSetIndex += 1;
    nextState.restCountdown = {
      startedAt: new Date().toISOString(),
      endsAt: new Date(Date.now() + ((exercise.restSeconds || 45) * 1000)).toISOString(),
      totalSeconds: exercise.restSeconds || 45
    };
    nextState.phase = "rest";
  }

  return saveSessionState(nextState);
}

function skipCurrentExercise(state) {
  const nextState = clone(state);
  const exercise = getCurrentExercise(nextState);

  if (!exercise) {
    return nextState;
  }

  exercise.skipped = true;
  nextState.setInProgress = false;
  nextState.restCountdown = null;
  nextState.currentExerciseIndex += 1;
  nextState.currentSetIndex = 0;
  nextState.completedExerciseCount += 1;
  nextState.phase = hasNextExercise(nextState)
    ? "exercise"
    : (hasCardio(nextState) ? "cardio" : "summary");

  return saveSessionState(nextState);
}

function completeCardio(state, durationMinutes) {
  const nextState = clone(state);
  nextState.cardio.completed = true;
  nextState.cardio.durationMinutes = durationMinutes;
  nextState.restCountdown = null;
  const activeBlock = nextState.cardioBlocks?.find((item) => !item.completed)
    || nextState.cardioBlocks?.[0]
    || null;

  if (activeBlock?.timing === "pre_strength") {
    nextState.cardioBlocks = nextState.cardioBlocks.map((item) =>
      item.cardioBlockId === activeBlock.cardioBlockId ? { ...item, completed: true } : item);
    nextState.preCardioCompleted = true;
    nextState.phase = nextState.warmupEnabled && !nextState.startedWarmup ? "warmup" : "exercise";
    return saveSessionState(nextState);
  }

  if (activeBlock?.timing === "standalone") {
    nextState.cardioBlocks = nextState.cardioBlocks.map((item) =>
      item.cardioBlockId === activeBlock.cardioBlockId ? { ...item, completed: true } : item);
  }

  nextState.phase = "summary";
  return saveSessionState(nextState);
}

function finalizeSummary(state) {
  const nextState = clone(state);
  const startedAt = nextState.startedAt ? new Date(nextState.startedAt).getTime() : Date.now();
  nextState.summary.actualDurationMinutes = Math.max(1, Math.round((Date.now() - startedAt) / 60000));
  nextState.status = "completed";
  nextState.phase = "summary";
  nextState.restCountdown = null;
  return saveSessionState(nextState);
}

function updateSessionState(mutator) {
  const current = getSessionState();
  if (!current) {
    return null;
  }

  const nextState = mutator(clone(current));
  return saveSessionState(nextState);
}

function startSetProgress() {
  return updateSessionState((state) => ({
    ...state,
    setInProgress: true,
    restCountdown: null,
    phase: "exercise"
  }));
}

function syncSessionWithWorkoutDetail(workout) {
  return updateSessionState((state) => {
    const currentExercises = state.exercises || [];
    const nextExercises = (workout?.exercises || []).map((exercise) => {
      const existing = currentExercises.find((item) => item.workoutExerciseId === exercise.workoutExerciseId);
      return {
        workoutExerciseId: exercise.workoutExerciseId,
        exerciseId: exercise.exerciseId,
        name: exercise.name,
        role: exercise.role,
        targetSets: exercise.targetSets,
        targetRepMin: exercise.targetRepMin,
        targetRepMax: exercise.targetRepMax,
        suggestedWeightKg: exercise.suggestedWeightKg,
        suggestedWeightLabel: exercise.suggestedWeightLabel,
        restStrategy: exercise.restStrategy || "rest_only",
        restSeconds: exercise.restSeconds || 45,
        completedSets: existing?.completedSets || [],
        skipped: existing?.skipped || false,
        draft: existing?.draft || null
      };
    });

    return {
      ...state,
      primaryGoal: workout?.primaryGoal || state.primaryGoal,
      sessionOrder: workout?.sessionOrder || state.sessionOrder,
      plannedDurationMinutes: workout?.plannedDurationMinutes || state.plannedDurationMinutes,
      warmupEnabled: typeof workout?.warmupEnabled === "boolean" ? workout.warmupEnabled : state.warmupEnabled,
      warmup: workout?.warmup || state.warmup,
      cardioBlocks: workout?.cardioBlocks || state.cardioBlocks,
      exercises: nextExercises,
      cardio: {
        ...state.cardio,
        durationMinutes: workout?.cardioBlocks?.[0]?.durationMinutes || state.cardio.durationMinutes,
        intensityMode: workout?.cardioBlocks?.[0]?.intensityMode || state.cardio.intensityMode
      },
      restCountdown: state.restCountdown
    };
  });
}

function saveCurrentSetDraft(fields) {
  return updateSessionState((state) => {
    const current = state.exercises[state.currentExerciseIndex];
    if (current) {
      current.draft = {
        ...(current.draft || {}),
        ...fields
      };
    }
    return state;
  });
}

function hasNextExercise(state) {
  return state.currentExerciseIndex < state.exercises.length;
}

function hasCardio(state) {
  return Array.isArray(state.cardioBlocks)
    && state.cardioBlocks.some((item) => item.timing === "post_strength" && !item.completed);
}

function clearRestCountdown() {
  return updateSessionState((state) => ({
    ...state,
    restCountdown: null
  }));
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

module.exports = {
  buildSessionState,
  clearSessionState,
  clearRestCountdown,
  completeCardio,
  finalizeSummary,
  getCurrentExercise,
  getCurrentSetNumber,
  getSessionState,
  hasCardio,
  hasNextExercise,
  recordCompletedSet,
  saveSessionState,
  saveCurrentSetDraft,
  skipCurrentExercise,
  syncSessionWithWorkoutDetail,
  startSetProgress,
  startSession,
  updateSessionState
};
