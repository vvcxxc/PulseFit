const { request } = require("../../utils/request");
const {
  getLocale,
  t,
  common,
  formatExerciseName,
  formatProgressionAction
} = require("../../utils/i18n");
const { clearSessionState, finalizeSummary, getSessionState, updateSessionState } = require("../../utils/workout-session");
const { playPageEnter, queuePageTransition } = require("../../utils/page-transition");

const _locale = getLocale();

Page({
  data: {
    locale: _locale,
    pageTransitionClass: "",
    commonText: common(_locale),
    texts: t("summary", _locale),
    session: null,
    completed: false,
    progressionUpdates: []
  },

  onShow() {
    playPageEnter(this);

    const locale = getLocale();
    const batch = {
      locale,
      commonText: common(locale),
      texts: t("summary", locale)
    };

    if (this.data.progressionUpdates.length > 0) {
      batch.progressionUpdates = this.buildDisplayProgressionUpdates(this.data.progressionUpdates, locale);
    }

    this.setData(batch);
    this.loadSummary();
  },

  async loadSummary() {
    const session = getSessionState();
    if (!session) {
      this.setData({ session: null, completed: false, progressionUpdates: [] });
      return;
    }

    updateSessionState((state) => ({
      ...state,
      phase: "summary"
    }));

    const summary = finalizeSummary(session);
    this.setData({ session: summary });

    await this.autoComplete(session, summary);
  },

  async autoComplete(session, summary) {
    if (!session?.sessionId) return;

    try {
      const result = await request({
        url: `/api/workouts/${session.sessionId}/complete`,
        method: "POST",
        data: {
          actualDurationMinutes: summary.summary.actualDurationMinutes,
          completedExerciseCount: summary.completedExerciseCount,
          completedSetCount: summary.completedSetCount
        }
      });

      clearSessionState();
      this.setData({
        completed: true,
        progressionUpdates: this.buildDisplayProgressionUpdates(result.data?.progressionUpdates || [], this.data.locale)
      });
    } catch (error) {
      console.error(error);
    }
  },

  goBack() {
    queuePageTransition("backward");
    wx.switchTab({ url: "/pages/index/index" });
  },

  buildDisplayProgressionUpdates(items, locale) {
    return (items || []).map((item) => ({
      ...item,
      displayExerciseName: formatExerciseName(item.exerciseName, locale),
      displayAction: formatProgressionAction(item.nextAction, locale),
      displayDetail: this.buildProgressionDetail(item, locale)
    }));
  },

  buildProgressionDetail(item, locale) {
    if (item.nextWeightKg !== null && item.nextWeightKg !== undefined) {
      return locale === "zh"
        ? `建议重量 ${item.nextWeightKg} kg`
        : `Suggested weight ${item.nextWeightKg} kg`;
    }

    if (item.nextRepTarget) {
      return locale === "zh"
        ? `建议次数 ${item.nextRepTarget}`
        : `Suggested reps ${item.nextRepTarget}`;
    }

    return "";
  }
});
