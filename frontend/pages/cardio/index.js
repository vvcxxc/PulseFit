const { request } = require("../../utils/request");
const { getLocale, t, common } = require("../../utils/i18n");
const { completeCardio, getSessionState, updateSessionState } = require("../../utils/workout-session");
const { playPageEnter, queuePageTransition } = require("../../utils/page-transition");

const _locale = getLocale();
const _texts = t("cardio", _locale);
const _session = getSessionState();

Page({
  data: {
    locale: _locale,
    pageTransitionClass: "",
    commonText: common(_locale),
    texts: _texts,
    cardTitle: _texts.postStrengthTitle || _texts.title,
    cardSubtitle: _texts.postStrengthSubtitle || _texts.subtitle,
    completeLabel: _texts.complete,
    durationMinutes: _session?.cardio?.durationMinutes || 20,
    saving: false,
    completed: false
  },

  onShow() {
    playPageEnter(this);

    const locale = getLocale();
    const texts = t("cardio", locale);
    const session = getSessionState();
    const cardioBlock = this.getActiveCardioBlock(session);

    updateSessionState((state) => ({
      ...state,
      phase: "cardio"
    }));

    this.setData({
      locale,
      commonText: common(locale),
      texts,
      cardTitle: this.getCardioTitle(cardioBlock, texts),
      cardSubtitle: this.getCardioSubtitle(cardioBlock, texts),
      completeLabel: this.getCompleteLabel(cardioBlock, texts),
      durationMinutes: session?.cardio?.durationMinutes || cardioBlock?.durationMinutes || 20,
      completed: !!session?.cardio?.completed
    });
  },

  onDurationChange(e) {
    this.setData({ durationMinutes: Number(e.detail.value) || 0 });
  },

  async goSummary() {
    const session = getSessionState();
    if (!session) {
      wx.switchTab({ url: "/pages/workout/index" });
      return;
    }

    this.setData({ saving: true });

    try {
      await request({
        url: `/api/workouts/${session.sessionId}/cardio`,
        method: "POST",
        data: {
          cardioBlockId: this.getActiveCardioBlock(session)?.cardioBlockId || null,
          durationMinutes: this.data.durationMinutes,
          intensityMode: session.cardio?.intensityMode || "steady",
          completed: true
        }
      });

      completeCardio(session, this.data.durationMinutes);
      this.setData({ saving: false, completed: true });
      const nextSession = getSessionState();
      const nextPage = nextSession?.phase === "warmup"
        ? "/pages/warmup/index"
        : nextSession?.phase === "exercise"
          ? "/pages/exercise/index"
          : "/pages/summary/index";
      queuePageTransition("forward");
      wx.redirectTo({ url: nextPage });
    } catch (error) {
      this.setData({ saving: false });
      console.error(error);
    }
  },

  getActiveCardioBlock(session) {
    const blocks = session?.cardioBlocks || [];
    return blocks.find((item) => !item.completed && (item.timing === "pre_strength" || item.timing === "standalone"))
      || blocks.find((item) => !item.completed)
      || blocks[0]
      || null;
  },

  getCardioTitle(cardioBlock, textsOverride) {
    const texts = textsOverride || this.data.texts;
    if (cardioBlock?.timing === "pre_strength") {
      return texts.preStrengthTitle;
    }

    if (cardioBlock?.timing === "standalone") {
      return texts.standaloneTitle;
    }

    return texts.postStrengthTitle || texts.title;
  },

  getCardioSubtitle(cardioBlock, textsOverride) {
    const texts = textsOverride || this.data.texts;
    if (cardioBlock?.timing === "pre_strength") {
      return texts.preStrengthSubtitle;
    }

    if (cardioBlock?.timing === "standalone") {
      return texts.standaloneSubtitle;
    }

    return texts.postStrengthSubtitle || texts.subtitle;
  },

  getCompleteLabel(cardioBlock, textsOverride) {
    const texts = textsOverride || this.data.texts;
    return cardioBlock?.timing === "pre_strength"
      ? texts.continueStrength
      : texts.complete;
  }
});
