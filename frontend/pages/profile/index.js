const { request } = require("../../utils/request");
const {
  getLocale,
  t,
  common,
  formatEquipmentType,
  formatExerciseName,
  formatGoal,
  formatSessionOrder
} = require("../../utils/i18n");
const { hideAndNavigate, playPageEnter } = require("../../utils/page-transition");

const _locale = getLocale();
const _texts = t("profile", _locale);

Page({
  data: {
    locale: _locale,
    pageTransitionClass: "",
    commonText: common(_locale),
    texts: _texts,
    profile: null,
    equipment: [],
    displayGoal: "",
    displayExperience: "",
    displayScene: "",
    displayOrder: "",
    totalSessions: 0,
    completedSessions: 0,
    history: [],
    historyFilter: "all",
    historyFilterIndex: 0,
    historyFilterLabel: _texts.filterAll || "全部",
    historyFilterOptions: [
      { value: "all", label: _texts.filterAll || "全部" },
      { value: "7d", label: _texts.filter7d || "近7天" },
      { value: "30d", label: _texts.filter30d || "近30天" },
      { value: "90d", label: _texts.filter90d || "近90天" }
    ],
    historyDetailVisible: false,
    historyDetailLoading: false,
    selectedHistory: null
  },

  onShow() {
    if (this.data._hidden) this.setData({ _hidden: false });
    playPageEnter(this);
    this.applyLocale();
    this.loadData();
  },

  applyLocale() {
    const locale = getLocale();
    const texts = t("profile", locale);
    this.setData({
      locale,
      commonText: common(locale),
      texts,
      historyFilterOptions: [
        { value: "all", label: texts.filterAll || "全部" },
        { value: "7d", label: texts.filter7d || "近7天" },
        { value: "30d", label: texts.filter30d || "近30天" },
        { value: "90d", label: texts.filter90d || "近90天" }
      ],
      historyFilterLabel: [texts.filterAll, texts.filter7d, texts.filter30d, texts.filter90d][this.data.historyFilterIndex] || texts.filterAll || "全部"
    });

    if (this.data.profile) {
      this.updateDisplayLabels();
    }
    if (this._allHistory) {
      this.applyHistoryFilter();
    }
  },

  async loadData() {
    try {
      const [profileResult, equipmentResult, historyResult] = await Promise.all([
        request({ url: "/api/users/profile" }),
        request({ url: "/api/equipment" }),
        request({ url: "/api/workouts/history?limit=1000" })
      ]);

      const profile = profileResult.data;
      const equipment = (equipmentResult.data || []).filter((item) => item.available);
      const history = historyResult.data || [];

      this.setData({
        profile: profile?.profileCompleted ? profile : null,
        equipment,
        totalSessions: history.length,
        completedSessions: history.filter((s) => s.status === "completed").length
      });

      this._allHistory = history;
      this.applyHistoryFilter();
      this.updateDisplayLabels();
    } catch (error) {
      console.error(error);
    }
  },

  updateDisplayLabels() {
    const locale = this.data.locale;
    const p = this.data.profile;
    if (!p) return;

    const onboardingTexts = t("onboarding", locale);
    this.setData({
      displayGoal: formatGoal(p.goal, locale),
      displayExperience: onboardingTexts.experienceOptions?.[p.experienceLevel] || p.experienceLevel,
      displayScene: onboardingTexts.sceneOptions?.[p.trainingScene] || p.trainingScene,
      displayOrder: formatSessionOrder(p.preferredSessionOrder, locale),
      equipment: this.data.equipment.map((item) => ({
        ...item,
        displayName: formatEquipmentType(item.equipmentType, locale)
      }))
    });
  },

  editProfile() {
    hideAndNavigate(this, "/pages/onboarding/index");
  },

  goOnboarding() {
    hideAndNavigate(this, "/pages/onboarding/index");
  },

  onHistoryFilterChange(e) {
    const idx = Number(e.detail.value);
    const opt = this.data.historyFilterOptions[idx];
    this.setData({
      historyFilter: opt.value,
      historyFilterIndex: idx,
      historyFilterLabel: opt.label
    });
    this.applyHistoryFilter();
  },

  applyHistoryFilter() {
    const all = this._allHistory || [];
    const filter = this.data.historyFilter;
    const now = new Date();
    let filtered = all;

    if (filter === "7d") {
      const cutoff = new Date(now.getTime() - 7 * 86400000);
      filtered = all.filter((s) => new Date(s.sessionDate) >= cutoff);
    } else if (filter === "30d") {
      const cutoff = new Date(now.getTime() - 30 * 86400000);
      filtered = all.filter((s) => new Date(s.sessionDate) >= cutoff);
    } else if (filter === "90d") {
      const cutoff = new Date(now.getTime() - 90 * 86400000);
      filtered = all.filter((s) => new Date(s.sessionDate) >= cutoff);
    }

    this.setData({
      history: filtered.map((s) => ({
        ...s,
        displayDate: this.formatDate(s.sessionDate),
        displayStatus: this.formatStatus(s.status)
      }))
    });
  },

  async viewHistoryDetail(e) {
    const sessionId = e.currentTarget.dataset.sessionId;
    if (!sessionId) return;

    this.setData({ historyDetailVisible: true, historyDetailLoading: true, selectedHistory: null });

    try {
      const result = await request({ url: `/api/workouts/${sessionId}` });
      this.setData({
        historyDetailLoading: false,
        selectedHistory: this.buildHistoryDetail(result.data, this.data.locale)
      });
    } catch (error) {
      this.setData({ historyDetailLoading: false });
      console.error(error);
    }
  },

  closeHistoryDetail() {
    this.setData({ historyDetailVisible: false, selectedHistory: null });
  },

  buildHistoryDetail(workout, locale) {
    if (!workout) return null;
    return {
      ...workout,
      displayDate: this.formatDate(workout.sessionDate),
      displayExercises: (workout.exercises || []).map((ex) => ({
        ...ex,
        displayName: formatExerciseName(ex.name, locale),
        displayWeight: ex.suggestedWeightKg != null ? `${ex.suggestedWeightKg} kg` : "-",
        displayReps: ex.targetRepMin === ex.targetRepMax
          ? `${ex.targetRepMax}`
          : `${ex.targetRepMin}-${ex.targetRepMax}`,
        completedSetCount: ex.completedSets?.length || 0
      }))
    };
  },

  formatDate(dateStr) {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  },

  formatStatus(status) {
    const texts = this.data.texts;
    const map = {
      completed: texts.statusCompleted || "已完成",
      in_progress: texts.statusInProgress || "进行中",
      abandoned: texts.statusAbandoned || "未完成"
    };
    return map[status] || status;
  }
});
