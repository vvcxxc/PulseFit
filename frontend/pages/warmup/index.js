const { getLocale, t, common } = require("../../utils/i18n");
const { getSessionState, saveSessionState } = require("../../utils/workout-session");
const { playPageEnter, queuePageTransition } = require("../../utils/page-transition");

const _locale = getLocale();
const _texts = t("warmup", _locale);
const _session = getSessionState();
const _items = _session?.warmup?.items?.length
  ? _session.warmup.items
  : [_texts.item1, _texts.item2, _texts.item3];
const _completedSteps = _session?.warmup?.completedSteps || [];
const _steps = _items.map((item, index) => ({
  id: index + 1,
  label: item,
  completed: _completedSteps.includes(index + 1)
}));

Page({
  data: {
    locale: _locale,
    pageTransitionClass: "",
    commonText: common(_locale),
    texts: _texts,
    steps: _steps,
    completedCount: _completedSteps.length
  },

  onShow() {
    playPageEnter(this);

    const locale = getLocale();
    const texts = t("warmup", locale);
    const session = getSessionState();
    const items = session?.warmup?.items?.length
      ? session.warmup.items
      : [texts.item1, texts.item2, texts.item3];
    const completedSteps = session?.warmup?.completedSteps || [];

    this.setData({
      locale,
      commonText: common(locale),
      texts,
      steps: items.map((item, index) => ({
        id: index + 1,
        label: item,
        completed: completedSteps.includes(index + 1)
      })),
      completedCount: completedSteps.length
    });
  },


  completeStep(e) {
    const stepId = Number(e.currentTarget.dataset.id);
    const steps = this.data.steps.map((step) =>
      step.id === stepId ? { ...step, completed: true } : step
    );

    this.setData({
      steps,
      completedCount: steps.filter((step) => step.completed).length
    });

    saveSessionState({
      ...getSessionState(),
      warmup: {
        ...(getSessionState()?.warmup || {}),
        completedSteps: steps.filter((step) => step.completed).map((step) => step.id)
      }
    });
  },

  completeWarmup() {
    const session = getSessionState();
    if (!session) {
      wx.switchTab({ url: "/pages/workout/index" });
      return;
    }

    saveSessionState({
      ...session,
      startedWarmup: true,
      warmup: {
        ...(session.warmup || {}),
        completedSteps: this.data.steps.filter((step) => step.completed).map((step) => step.id)
      },
      phase: "exercise"
    });

    queuePageTransition("forward");
    wx.redirectTo({ url: "/pages/exercise/index" });
  },

  skipWarmup() {
    saveSessionState({
      ...getSessionState(),
      startedWarmup: true,
      phase: "exercise"
    });

    queuePageTransition("forward");
    wx.redirectTo({ url: "/pages/exercise/index" });
  }
});
