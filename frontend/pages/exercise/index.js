const { request } = require("../../utils/request");
const {
  getLocale,
  t,
  common,
  formatExerciseName,
  formatSubstitutionReason
} = require("../../utils/i18n");
const {
  getCurrentExercise,
  getCurrentSetNumber,
  getSessionState,
  hasCardio,
  hasNextExercise,
  recordCompletedSet,
  saveCurrentSetDraft,
  skipCurrentExercise,
  syncSessionWithWorkoutDetail,
  startSetProgress,
  updateSessionState
} = require("../../utils/workout-session");
const { hideAndNavigate, playContentSwap, playPageEnter, queuePageTransition } = require("../../utils/page-transition");

const _locale = getLocale();
const _texts = t("exercise", _locale);
const _common = common(_locale);
const _session = getSessionState();
const _exercise = getCurrentExercise(_session);

function _preDisplayExercise(exercise) {
  if (!exercise) return null;
  const hasWeight = exercise.suggestedWeightKg != null && exercise.suggestedWeightKg !== "";
  return {
    ...exercise,
    displayName: formatExerciseName(exercise.name, _locale),
    displayRestStrategy: _texts?.restStrategyMap?.[exercise.restStrategy] || exercise.restStrategy,
    displaySuggestedWeight: hasWeight
      ? `${exercise.suggestedWeightKg} kg`
      : (exercise.suggestedWeightLabel || _common.notAvailable),
    displayInstructionSummary: exercise.detail?.instructionSummary || "",
    displayDifficultyLevel: _texts?.difficultyLevelMap?.[exercise.detail?.difficultyLevel] || exercise.detail?.difficultyLevel || ""
  };
}

Page({
  data: {
    locale: _locale,
    pageTransitionClass: "",
    exerciseTransitionClass: "",
    commonText: _common,
    texts: _texts,
    session: _session || null,
    exercise: _preDisplayExercise(_exercise),
    currentSetNumber: (_session && getCurrentSetNumber(_session)) || 1,
    actualReps: _exercise?.draft?.actualReps ?? _exercise?.targetRepMax ?? 0,
    actualWeightKg: _exercise?.draft?.actualWeightKg ?? _exercise?.suggestedWeightKg ?? "",
    effortLabel: _exercise?.draft?.effortLabel || "normal",
    currentEffortLabel: _texts?.effortLabelMap?.[_exercise?.draft?.effortLabel || "normal"] || "normal",
    painFlag: !!_exercise?.draft?.painFlag,
    saving: false,
    started: !!_session?.setInProgress,
    recordModalVisible: false,
    exerciseDetailLoading: false,
    substitutionLoading: false,
    substitutions: [],
    exerciseProgress: _session?.exercises ? _session.exercises.map((ex, idx) => ({
      name: formatExerciseName(ex.name, _locale),
      status: idx < _session.currentExerciseIndex ? "completed"
        : idx === _session.currentExerciseIndex ? "current" : "pending"
    })) : []
  },

  onShow() {
    playPageEnter(this);

    const locale = getLocale();
    const texts = t("exercise", locale);
    const session = getSessionState();
    const exercise = getCurrentExercise(session);

    if (!session || !exercise) {
      wx.switchTab({ url: "/pages/workout/index" });
      return;
    }

    const previousWorkoutExerciseId = this.data.exercise?.workoutExerciseId;
    const shouldAnimateSwap = !!previousWorkoutExerciseId && previousWorkoutExerciseId !== exercise.workoutExerciseId;

    this.setData({
      _hidden: false,
      locale,
      commonText: common(locale),
      texts,
      session,
      exercise: this.buildDisplayExercise(exercise, locale),
      currentSetNumber: getCurrentSetNumber(session),
      actualReps: exercise.draft?.actualReps ?? exercise.targetRepMax,
      actualWeightKg: exercise.draft?.actualWeightKg ?? exercise.suggestedWeightKg ?? "",
      effortLabel: exercise.draft?.effortLabel || "normal",
      currentEffortLabel: this.getEffortDisplayLabel(exercise.draft?.effortLabel || "normal"),
      painFlag: !!exercise.draft?.painFlag,
      started: !!session.setInProgress,
      substitutions: this.buildDisplaySubstitutions(exercise.draft?.substitutions || [], locale),
      exerciseProgress: this.buildExerciseProgress(session, locale)
    });

    if (shouldAnimateSwap) {
      playContentSwap(this, "exerciseTransitionClass");
    }

    this.loadExerciseDetail(exercise.exerciseId);

    updateSessionState((state) => ({
      ...state,
      phase: "exercise"
    }));
  },

  loadSession() {
    const locale = this.data.locale;
    const session = getSessionState();
    const exercise = getCurrentExercise(session);

    if (!session || !exercise) {
      wx.switchTab({ url: "/pages/workout/index" });
      return;
    }

    this.setData({
      session,
      exercise: this.buildDisplayExercise(exercise, locale),
      currentSetNumber: getCurrentSetNumber(session),
      actualReps: exercise.draft?.actualReps ?? exercise.targetRepMax,
      actualWeightKg: exercise.draft?.actualWeightKg ?? exercise.suggestedWeightKg ?? "",
      effortLabel: exercise.draft?.effortLabel || "normal",
      currentEffortLabel: this.getEffortDisplayLabel(exercise.draft?.effortLabel || "normal"),
      painFlag: !!exercise.draft?.painFlag,
      started: false,
      substitutions: this.buildDisplaySubstitutions(exercise.draft?.substitutions || [], locale),
      exerciseProgress: this.buildExerciseProgress(session, locale)
    });

    playContentSwap(this, "exerciseTransitionClass");
    this.loadExerciseDetail(exercise.exerciseId);
  },

  startSet() {
    startSetProgress();
    this.setData({ started: true });
    playContentSwap(this, "exerciseTransitionClass");
  },

  openRecordModal() {
    this.setData({ recordModalVisible: true });
  },

  onModalFieldChange(e) {
    const { field, value } = e.detail;
    if (field === "reps") {
      this.setData({ actualReps: value });
      saveCurrentSetDraft({ actualReps: value });
    } else if (field === "weight") {
      this.setData({ actualWeightKg: value });
      saveCurrentSetDraft({ actualWeightKg: value });
    } else if (field === "effort") {
      this.setData({
        effortLabel: value,
        currentEffortLabel: this.getEffortDisplayLabel(value)
      });
      saveCurrentSetDraft({ effortLabel: value });
    } else if (field === "pain") {
      this.setData({ painFlag: value });
      saveCurrentSetDraft({ painFlag: value });
      if (value && this.data.substitutions.length === 0) {
        this.loadSubstitutions();
      }
    }
  },

  onModalConfirm() {
    this.setData({ recordModalVisible: false });
    this.completeSet();
  },

  onModalCancel() {
    this.setData({ recordModalVisible: false });
  },

  async completeSet() {
    const { session, exercise, currentSetNumber } = this.data;
    if (!session || !exercise) {
      return;
    }

    this.setData({ saving: true });

    try {
      await request({
        url: `/api/workouts/${session.sessionId}/sets`,
        method: "POST",
        data: {
          workoutExerciseId: exercise.workoutExerciseId,
          setIndex: currentSetNumber,
          targetReps: exercise.targetRepMax,
          actualReps: Number(this.data.actualReps),
          actualWeightKg: this.data.actualWeightKg === "" ? null : Number(this.data.actualWeightKg),
          barWeightKg: null,
          plateDetail: null,
          rpe: this.mapEffortToRpe(this.data.effortLabel),
          effortLabel: this.data.effortLabel,
          completed: true,
          painFlag: this.data.painFlag
        }
      });

      const nextSession = recordCompletedSet(session, {
        setIndex: currentSetNumber,
        actualReps: Number(this.data.actualReps),
        actualWeightKg: this.data.actualWeightKg === "" ? null : Number(this.data.actualWeightKg),
        effortLabel: this.data.effortLabel,
        painFlag: this.data.painFlag
      });

      this.setData({ saving: false, session: nextSession });

      if (hasNextExercise(nextSession) && nextSession.currentSetIndex > 0) {
        hideAndNavigate(this, "/pages/rest/index");
        return;
      }

      if (hasNextExercise(nextSession)) {
        this.loadSession();
        return;
      }

      queuePageTransition("forward");
      wx.redirectTo({
        url: hasCardio(nextSession) ? "/pages/cardio/index" : "/pages/summary/index"
      });
    } catch (error) {
      this.setData({ saving: false });
      wx.showToast({ title: this.data.texts.saveFailed, icon: "none" });
      console.error(error);
    }
  },

  async loadSubstitutions() {
    const exerciseId = this.data.exercise?.exerciseId;
    if (!exerciseId) {
      return;
    }

    this.setData({ substitutionLoading: true });

    try {
      const result = await request({
        url: `/api/exercises/${exerciseId}/substitutions`
      });

      this.setData({
        substitutionLoading: false,
        substitutions: this.buildDisplaySubstitutions(result.data || [], this.data.locale)
      });
      saveCurrentSetDraft({ substitutions: result.data || [] });
    } catch (error) {
      this.setData({
        substitutionLoading: false,
        substitutions: []
      });
      console.error(error);
    }
  },

  async loadExerciseDetail(exerciseId) {
    if (!exerciseId) {
      return;
    }

    this.setData({ exerciseDetailLoading: true });

    try {
      const result = await request({
        url: `/api/exercises/${exerciseId}`
      });

      const detail = result.data || null;
      if (!detail) {
        this.setData({ exerciseDetailLoading: false });
        return;
      }

      this.setData({
        exerciseDetailLoading: false,
        exercise: this.buildDisplayExercise({
          ...(this.data.exercise || {}),
          detail
        }, this.data.locale)
      });
    } catch (error) {
      this.setData({ exerciseDetailLoading: false });
      console.error(error);
    }
  },

  async replaceExercise(e) {
    const targetExerciseId = Number(e.currentTarget.dataset.exerciseId);
    const targetName = e.currentTarget.dataset.name;
    const { session, exercise } = this.data;

    if (!session || !exercise || !targetExerciseId) {
      return;
    }

    this.setData({ saving: true });

    try {
      await request({
        url: `/api/workouts/${session.sessionId}/replace-exercise`,
        method: "POST",
        data: {
          workoutExerciseId: exercise.workoutExerciseId,
          targetExerciseId
        }
      });

      const detailResult = await request({
        url: `/api/workouts/${session.sessionId}`
      });

      const nextSession = syncSessionWithWorkoutDetail(detailResult.data) || updateSessionState((state) => {
        const current = state.exercises[state.currentExerciseIndex];
        if (current) {
          current.exerciseId = targetExerciseId;
          current.name = targetName || current.name;
        }
        return state;
      });

      this.setData({
        saving: false,
        session: nextSession,
        substitutions: []
      });
      this.loadSession();
    } catch (error) {
      this.setData({ saving: false });
      wx.showToast({ title: this.data.texts.replaceFailed, icon: "none" });
      console.error(error);
    }
  },

  skipExercise() {
    const texts = this.data.texts;
    wx.showModal({
      title: texts.skipConfirmTitle,
      content: texts.skipConfirmContent,
      confirmText: texts.skipConfirmOk,
      cancelText: texts.skipConfirmCancel,
      success: (res) => {
        if (res.confirm) {
          this.doSkipExercise();
        }
      }
    });
  },

  async doSkipExercise() {
    const { session, exercise } = this.data;
    if (!session || !exercise) {
      return;
    }

    this.setData({ saving: true });

    try {
      await request({
        url: `/api/workouts/${session.sessionId}/skip-exercise`,
        method: "POST",
        data: {
          workoutExerciseId: exercise.workoutExerciseId,
          reason: this.data.painFlag ? "pain_flag" : "manual_skip"
        }
      });

      const nextSession = skipCurrentExercise(session);
      this.setData({ saving: false, session: nextSession });

      if (hasNextExercise(nextSession)) {
        this.loadSession();
        return;
      }

      queuePageTransition("forward");
      wx.redirectTo({
        url: hasCardio(nextSession) ? "/pages/cardio/index" : "/pages/summary/index"
      });
    } catch (error) {
      this.setData({ saving: false });
      wx.showToast({ title: this.data.texts.skipFailed, icon: "none" });
      console.error(error);
    }
  },

  mapEffortToRpe(effortLabel) {
    const mapping = {
      easy: 6,
      normal: 7,
      hard: 8,
      very_hard: 9
    };

    return mapping[effortLabel] || 7;
  },

  getEffortDisplayLabel(effortLabel) {
    return this.data.texts?.effortLabelMap?.[effortLabel] || effortLabel;
  },

  getRestStrategyDisplayLabel(strategy) {
    return this.data.texts?.restStrategyMap?.[strategy] || strategy;
  },

  buildDisplayExercise(exercise, locale) {
    if (!exercise) {
      return null;
    }

    const hasWeight = exercise.suggestedWeightKg !== null && exercise.suggestedWeightKg !== undefined && exercise.suggestedWeightKg !== "";
    const displaySuggestedWeight = hasWeight
      ? `${exercise.suggestedWeightKg} kg`
      : (exercise.suggestedWeightLabel || this.data.commonText.notAvailable);

    return {
      ...exercise,
      displayName: formatExerciseName(exercise.name, locale),
      displayRestStrategy: this.getRestStrategyDisplayLabel(exercise.restStrategy),
      displaySuggestedWeight,
      displayInstructionSummary: exercise.detail?.instructionSummary || "",
      displayDifficultyLevel: this.data.texts?.difficultyLevelMap?.[exercise.detail?.difficultyLevel] || exercise.detail?.difficultyLevel || ""
    };
  },

  buildExerciseProgress(session, locale) {
    if (!session?.exercises) return [];
    return session.exercises.map((ex, idx) => ({
      name: formatExerciseName(ex.name, locale),
      status: idx < session.currentExerciseIndex ? "completed"
        : idx === session.currentExerciseIndex ? "current" : "pending"
    }));
  },

  buildDisplaySubstitutions(items, locale) {
    return (items || []).map((item) => ({
      ...item,
      displayName: formatExerciseName(item.name, locale),
      displayReason: formatSubstitutionReason(item.reason, locale)
    }));
  }
});
