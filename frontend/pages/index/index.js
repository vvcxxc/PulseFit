const app = getApp();
const { request } = require("../../utils/request");
const { getLocale, setLocale, t, common } = require("../../utils/i18n");
const { hideAndNavigate, hideAndSwitchTab, playPageEnter, queuePageTransition } = require("../../utils/page-transition");

const _locale = getLocale();
const _texts = t("index", _locale);
const _langIdx = _locale === "en" ? 1 : 0;
const _langOptions = [{ label: "中文", value: "zh" }, { label: "English", value: "en" }];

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
    currentLanguageLabel: _langOptions[_langIdx].label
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
    this.setData({
      locale,
      commonText: common(locale),
      texts,
      features: texts.features,
      authReady: app.globalData.authReady,
      authError: app.globalData.authError,
      languageIndex: langIdx,
      currentLanguageLabel: this.data.languageOptions[langIdx].label
    });
  },

  onLanguageChange(e) {
    const selected = this.data.languageOptions[Number(e.detail.value)];
    setLocale(selected.value);
    this.applyLocale();
  },

  goToOnboarding() {
    hideAndNavigate(this, "/pages/onboarding/index");
  },

  goToWorkout() {
    queuePageTransition("forward");
    hideAndSwitchTab(this, "/pages/workout/index");
  }
});
