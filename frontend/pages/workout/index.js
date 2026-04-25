const { request } = require("../../utils/request");
const {
  getLocale,
  t,
  common,
  formatExerciseName,
  formatGoal,
  formatSessionOrder
} = require("../../utils/i18n");
const {
  buildSessionState,
  getSessionState,
  startSession
} = require("../../utils/workout-session");
const { hideAndNavigate, playContentSwap, playPageEnter, queuePageTransition } = require("../../utils/page-transition");

const _locale = getLocale();
const _texts = t("workout", _locale);
const _fatigueModeOptions = Object.keys(_texts.fatigueModeOptions || {}).map((value) => ({
  value,
  label: _texts.fatigueModeOptions[value]
}));

Page({
  data: {
    locale: _locale,
    pageTransitionClass: "",
    commonText: common(_locale),
    texts: _texts,
    fatigueModeOptions: _fatigueModeOptions,
    selectedFatigueModeLabel: _fatigueModeOptions.find((o) => o.value === "normal")?.label || "normal",
    workout: null,
    activeSession: null,
    loading: false,
    actionLoading: false,
    emptyText: "",
    fatigueMode: "normal",
    overviewTransitionClass: ""
  },

  onShow() {
    playPageEnter(this);

    const locale = getLocale();
    const texts = t("workout", locale);
    const fatigueModeOptions = this.buildOptions(texts.fatigueModeOptions);
    const app = getApp();
    const prefetched = app.globalData.prefetchedWorkout;

    const batch = {
      _hidden: false,
      locale,
      commonText: common(locale),
      texts,
      fatigueModeOptions,
      selectedFatigueModeLabel: this.findLabel(fatigueModeOptions, this.data.fatigueMode)
    };

    if (prefetched) {
      app.globalData.prefetchedWorkout = null;
      const activeSession = getSessionState();
      batch.loading = false;
      batch.workout = this.buildDisplayWorkout(prefetched, locale);
      batch.activeSession = activeSession?.sessionId === prefetched.sessionId
        ? this.buildDisplaySession(activeSession, locale) : null;
      this.setData(batch);
      return;
    }

    if (this.data.workout) {
      batch.workout = this.buildDisplayWorkout(this.data.workout, locale);
    }
    if (this.data.activeSession) {
      batch.activeSession = this.buildDisplaySession(this.data.activeSession, locale);
    }

    this.setData(batch);
    this.loadTodayWorkout();
  },

  async loadTodayWorkout() {
    this.setData({ loading: true, emptyText: "" });

    try {
      const result = await request({
        url: "/api/workouts/today"
      });

      const activeSession = getSessionState();
      this.setData({
        loading: false,
        workout: this.buildDisplayWorkout(result.data, this.data.locale),
        activeSession: activeSession?.sessionId === result.data.sessionId
          ? this.buildDisplaySession(activeSession, this.data.locale)
          : null
      });
    } catch (error) {
      this.setData({
        loading: false,
        workout: null,
        activeSession: null,
        emptyText: this.data.texts.noWorkout
      });
      console.error(error);
    }
  },

  regenerateWorkout() {
    if (this._regenerating) return;
    if (this.data.activeSession) {
      const texts = this.data.texts;
      wx.showModal({
        title: texts.regenerateConfirmTitle,
        content: texts.regenerateConfirmContent,
        confirmText: texts.regenerateConfirmOk,
        cancelText: texts.regenerateConfirmCancel,
        success: (res) => {
          if (res.confirm) this.doRegenerateWorkout();
        }
      });
      return;
    }
    this.doRegenerateWorkout();
  },

  async doRegenerateWorkout() {
    this._regenerating = true;
    try {
      await request({
        url: "/api/workouts/generate",
        method: "POST",
        data: {
          fatigueMode: this.data.fatigueMode,
          forceRegenerate: true
        }
      });

      const result = await request({ url: "/api/workouts/today" });
      const activeSession = getSessionState();
      this.setData({
        workout: this.buildDisplayWorkout(result.data, this.data.locale),
        activeSession: activeSession?.sessionId === result.data.sessionId
          ? this.buildDisplaySession(activeSession, this.data.locale)
          : null
      });
      playContentSwap(this, "overviewTransitionClass");
    } catch (error) {
      wx.showToast({ title: this.data.texts.generateFailed, icon: "none" });
      console.error(error);
    } finally {
      this._regenerating = false;
    }
  },

  onFatigueModeChange(e) {
    const fatigueMode = this.data.fatigueModeOptions[Number(e.detail.value)].value;
    this.setData({
      fatigueMode,
      selectedFatigueModeLabel: this.findLabel(this.data.fatigueModeOptions, fatigueMode)
    });
  },

  async startWorkout() {
    if (!this.data.workout) {
      return;
    }

    this.setData({ actionLoading: true });

    try {
      await request({
        url: `/api/workouts/${this.data.workout.sessionId}/start`,
        method: "POST"
      });

      const state = startSession(buildSessionState(this.data.workout));
      this.setData({ actionLoading: false });
      this.navigateToExecutionStart(state);
    } catch (error) {
      this.setData({ actionLoading: false });
      wx.showToast({ title: this.data.texts.startFailed, icon: "none" });
      console.error(error);
    }
  },

  continueWorkout() {
    if (!this.data.activeSession) {
      return;
    }

    this.navigateToExecutionStart(this.data.activeSession);
  },

  navigateToExecutionStart(state) {
    const phase = state.phase || ((state.warmupEnabled && !state.startedWarmup) ? "warmup" : "exercise");
    const routeMap = {
      warmup: "/pages/warmup/index",
      exercise: "/pages/exercise/index",
      rest: "/pages/rest/index",
      cardio: "/pages/cardio/index",
      summary: "/pages/summary/index"
    };

    hideAndNavigate(this, routeMap[phase] || "/pages/exercise/index");
  },

  buildDisplayWorkout(workout, locale) {
    if (!workout) {
      return null;
    }

    return {
      ...workout,
      displayPrimaryGoal: formatGoal(workout.primaryGoal, locale),
      displaySessionOrder: formatSessionOrder(workout.sessionOrder, locale),
      displayExercises: (workout.exercises || []).map((item) => ({
        ...item,
        displayName: formatExerciseName(item.name, locale)
      }))
    };
  },

  buildDisplaySession(session, locale) {
    if (!session) {
      return null;
    }

    return {
      ...session,
      exerciseTotal: session.exercises?.length || 0,
      displayExercises: (session.exercises || []).map((ex, idx) => ({
        ...ex,
        displayName: formatExerciseName(ex.name, locale),
        completedSetCount: ex.completedSets?.length || 0,
        status: ex.skipped ? "skipped"
          : idx < session.currentExerciseIndex ? "completed"
          : idx === session.currentExerciseIndex ? "current"
          : "pending"
      }))
    };
  },

  buildOptions(optionMap) {
    return Object.keys(optionMap || {}).map((value) => ({
      value,
      label: optionMap[value]
    }));
  },

  findLabel(options, currentValue) {
    return options.find((item) => item.value === currentValue)?.label || currentValue;
  }
});
