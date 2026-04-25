const { login } = require("./utils/auth");
const { getLocale, t } = require("./utils/i18n");
const { request } = require("./utils/request");
const { isLocalMode } = require("./utils/local-mode");

App({
  globalData: {
    productName: "PulseFit",
    user: null,
    token: "",
    workoutState: null,
    authReady: false,
    authError: "",
    locale: "zh",
    prefetchedWorkout: null
  },

  _authCallbacks: [],

  onAuthReady(cb) {
    if (this.globalData.authReady || this.globalData.authError) {
      cb();
    } else {
      this._authCallbacks.push(cb);
    }
  },

  _notifyAuthCallbacks() {
    this._authCallbacks.forEach(cb => cb());
    this._authCallbacks = [];
  },

  async onLaunch() {
    const token = wx.getStorageSync("token") || "";
    const workoutState = wx.getStorageSync("workoutState") || null;
    const locale = getLocale();

    this.globalData.token = token;
    this.globalData.workoutState = workoutState;
    this.globalData.locale = locale;

    if (isLocalMode()) {
      this.globalData.token = "local-token";
      this.globalData.authReady = true;
      this.globalData.authError = "";
      this._notifyAuthCallbacks();
      this.prefetchWorkout();
      return;
    }

    try {
      const result = await login();
      this.globalData.token = result?.data?.token || "";
      this.globalData.authReady = true;
      this.globalData.authError = "";
    } catch (error) {
      this.globalData.authReady = false;
      this.globalData.authError = t("app", locale).authFailed;
      console.error(error);
    }

    this._notifyAuthCallbacks();
    this.prefetchWorkout();
  },

  prefetchWorkout() {
    if (!this.globalData.authReady) return;
    request({ url: "/api/workouts/today" }).then((result) => {
      this.globalData.prefetchedWorkout = result.data || null;
    }).catch(() => {});
  }
});
