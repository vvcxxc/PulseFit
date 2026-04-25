const { getLocale, t, common, formatExerciseName } = require("../../utils/i18n");
const { clearRestCountdown, getCurrentExercise, getSessionState, updateSessionState } = require("../../utils/workout-session");
const { playPageEnter, queuePageTransition } = require("../../utils/page-transition");

const _locale = getLocale();
const _texts = t("rest", _locale);
const _session = getSessionState();
const _exercise = getCurrentExercise(_session);
const _prevExercise = _session?.exercises?.[(_session?.currentExerciseIndex || 0) - 1] || _exercise;
const _activeExercise = _exercise || _prevExercise;

Page({
  data: {
    locale: _locale,
    pageTransitionClass: "",
    commonText: common(_locale),
    texts: _texts,
    seconds: _activeExercise?.restSeconds || 45,
    exerciseName: formatExerciseName(_activeExercise?.name || "", _locale),
    completedSets: _session?.currentSetIndex || _activeExercise?.completedSets?.length || 0,
    targetSets: _activeExercise?.targetSets || 0
  },

  onShow() {
    playPageEnter(this);

    const locale = getLocale();
    const texts = t("rest", locale);
    const session = getSessionState();
    const exercise = getCurrentExercise(session);
    const previousExercise = session?.exercises?.[session.currentExerciseIndex - 1] || exercise;
    const activeExercise = exercise || previousExercise;
    const countdown = session?.restCountdown;
    const fallbackSeconds = activeExercise?.restSeconds || 45;
    const remainingSeconds = countdown?.endsAt
      ? Math.max(0, Math.ceil((new Date(countdown.endsAt).getTime() - Date.now()) / 1000))
      : fallbackSeconds;

    this.setData({
      locale,
      commonText: common(locale),
      texts,
      exerciseName: formatExerciseName(activeExercise?.name || "", locale),
      completedSets: session?.currentSetIndex || activeExercise?.completedSets?.length || 0,
      targetSets: activeExercise?.targetSets || 0,
      seconds: remainingSeconds
    });

    this.startCountdown();
  },

  onHide() {
    this.clearTimer();
  },

  onUnload() {
    this.clearTimer();
  },

  startCountdown() {
    this.clearTimer();
    this.timer = setInterval(() => {
      const nextValue = this.data.seconds - 1;
      if (nextValue <= 0) {
        this.clearTimer();
        this.setData({ seconds: 0 });
        clearRestCountdown();
        wx.vibrateShort({ type: "heavy" });
        return;
      }

      this.setData({ seconds: nextValue });
    }, 1000);
  },

  clearTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  },

  goWorkout() {
    this.clearTimer();
    clearRestCountdown();
    updateSessionState((state) => ({
      ...state,
      phase: "exercise"
    }));
    queuePageTransition("forward");
    wx.redirectTo({ url: "/pages/exercise/index" });
  },

  goNextSet() {
    this.goWorkout();
  }
});
