const app = getApp();
const { request } = require("../../utils/request");
const { getLocale, setLocale, t, common } = require("../../utils/i18n");
const { getMode, setMode } = require("../../utils/local-mode");
const { hideAndNavigate, hideAndSwitchTab, playPageEnter, queuePageTransition } = require("../../utils/page-transition");

const _locale = getLocale();
const _texts = t("index", _locale);
const _langIdx = _locale === "en" ? 1 : 0;
const _langOptions = [{ label: "中文", value: "zh" }, { label: "English", value: "en" }];
const _mode = getMode();
const _modeOptions = [
  { label: _texts.normalMode || "常规模式", value: "normal" },
  { label: _texts.localMode || "本地模式", value: "local" }
];
const _modeIdx = _mode === "local" ? 1 : 0;

Page({
  data: {
    productName: "PulseFit",
    locale: _locale,
    pageTransitionClass: "",
    commonText: common(_locale),
    texts: _texts,
    authReady: false,
    authError: "",
    features: _texts.features || [],
    profileCompleted: false,
    languageOptions: _langOptions,
    languageIndex: _langIdx,
    currentLanguageLabel: _langOptions[_langIdx].label,
    modeOptions: _modeOptions,
    modeIndex: _modeIdx,
    currentModeLabel: _modeOptions[_modeIdx].label
  },

  onShow() {
    if (this.data._hidden) this.setData({ _hidden: false });
    playPageEnter(this);
    this.applyLocale();
    app.onAuthReady(() => {
      this.applyLocale();
      this.checkProfile();
    });
  },

  async checkProfile() {
    try {
      const result = await request({ url: "/api/users/profile" });
      this.setData({ profileCompleted: !!result.data?.profileCompleted });
    } catch (error) {
      this.setData({ profileCompleted: false });
    }
  },

  applyLocale() {
    const locale = getLocale();
    const texts = t("index", locale);

    app.globalData.locale = locale;
    if (!app.globalData.authReady && app.globalData.authError) {
      app.globalData.authError = t("app", locale).authFailed;
    }

    const langIdx = locale === "en" ? 1 : 0;
    const modeOptions = [
      { label: texts.normalMode || "常规模式", value: "normal" },
      { label: texts.localMode || "本地模式", value: "local" }
    ];
    const modeIdx = getMode() === "local" ? 1 : 0;
    this.setData({
      locale,
      commonText: common(locale),
      texts,
      features: texts.features,
      authReady: app.globalData.authReady,
      authError: app.globalData.authError,
      languageIndex: langIdx,
      currentLanguageLabel: this.data.languageOptions[langIdx].label,
      modeOptions,
      modeIndex: modeIdx,
      currentModeLabel: modeOptions[modeIdx].label
    });
  },

  onLanguageChange(e) {
    const selected = this.data.languageOptions[Number(e.detail.value)];
    setLocale(selected.value);
    this.applyLocale();
  },

  onModeChange(e) {
    const selected = this.data.modeOptions[Number(e.detail.value)];
    if (selected.value === getMode()) return;
    const texts = this.data.texts;
    const content = selected.value === "local"
      ? texts.modeSwitchToLocal
      : texts.modeSwitchToNormal;
    wx.showModal({
      title: texts.modeSwitchTitle,
      content,
      showCancel: true,
      success: (res) => {
        if (!res.confirm) return;
        setMode(selected.value);
        wx.reLaunch({ url: "/pages/index/index" });
      }
    });
  },

  goToOnboarding() {
    hideAndNavigate(this, "/pages/onboarding/index");
  },

  goToWorkout() {
    queuePageTransition("forward");
    hideAndSwitchTab(this, "/pages/workout/index");
  }
});
