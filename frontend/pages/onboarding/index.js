const { request } = require("../../utils/request");
const { getLocale, t, common } = require("../../utils/i18n");
const { playPageEnter } = require("../../utils/page-transition");

const TOTAL_STEPS = 9;
const _locale = getLocale();
const _texts = t("onboarding", _locale);

function _buildOptions(optionMap) {
  return Object.keys(optionMap || {}).map((value) => ({
    value,
    label: optionMap[value]
  }));
}

function _findLabel(options, value) {
  return options.find((item) => item.value === value)?.label || value;
}

const _goalOptions = _buildOptions(_texts.goalOptions);
const _experienceOptions = _buildOptions(_texts.experienceOptions);
const _sceneOptions = _buildOptions(_texts.sceneOptions);
const _sessionOrderOptions = _buildOptions(_texts.sessionOrderOptions);
const _equipmentOptions = _buildOptions(_texts.equipmentOptions);
const _limitationOptions = _buildOptions(_texts.limitationOptions);
const _focusOptions = _buildOptions(_texts.focusOptions);
const _cardioOptions = _buildOptions(_texts.cardioOptions);
const _genderOptions = _buildOptions(_texts.genderOptions);

Page({
  data: {
    locale: _locale,
    pageTransitionClass: "",
    commonText: common(_locale),
    texts: _texts,
    currentStep: 1,
    totalSteps: TOTAL_STEPS,
    goalOptions: _goalOptions,
    experienceOptions: _experienceOptions,
    sceneOptions: _sceneOptions,
    sessionOrderOptions: _sessionOrderOptions,
    equipmentOptions: _equipmentOptions,
    limitationOptions: _limitationOptions,
    focusOptions: _focusOptions,
    cardioOptions: _cardioOptions,
    genderOptions: _genderOptions,
    selectedGoalLabel: _findLabel(_goalOptions, "muscle_gain"),
    selectedExperienceLabel: _findLabel(_experienceOptions, "beginner"),
    selectedSceneLabel: _findLabel(_sceneOptions, "home"),
    selectedSessionOrderLabel: _findLabel(_sessionOrderOptions, "auto"),
    selectedEquipmentValues: ["bodyweight"],
    equipmentCheckedMap: { bodyweight: true },
    selectedLimitations: [],
    limitationCheckedMap: {},
    selectedPrimaryFocus: [],
    primaryFocusCheckedMap: {},
    selectedSecondaryFocus: [],
    selectedCardioPreference: "none",
    selectedCardioLabel: _findLabel(_cardioOptions, "none"),
    selectedGenderLabel: "",
    selectedEquipmentSummary: _equipmentOptions.filter((o) => o.value === "bodyweight").map((o) => o.label).join(", ") || "-",
    selectedLimitationSummary: common(_locale).none || "无",
    selectedPrimaryFocusSummary: "-",
    form: {
      goal: "muscle_gain",
      experienceLevel: "beginner",
      daysPerWeek: 4,
      sessionMinutes: 45,
      trainingScene: "home",
      preferredSessionOrder: "auto",
      gender: "",
      age: "",
      heightCm: "",
      weightKg: ""
    },
    saving: false
  },

  onShow() {
    playPageEnter(this);
    this.applyLocale();
    this.loadProfile();
    this.loadEquipment();
  },

  applyLocale() {
    const locale = getLocale();
    const texts = t("onboarding", locale);

    this.setData({
      locale,
      commonText: common(locale),
      texts,
      goalOptions: this.buildOptions(texts.goalOptions),
      experienceOptions: this.buildOptions(texts.experienceOptions),
      sceneOptions: this.buildOptions(texts.sceneOptions),
      sessionOrderOptions: this.buildOptions(texts.sessionOrderOptions),
      equipmentOptions: this.buildOptions(texts.equipmentOptions),
      limitationOptions: this.buildOptions(texts.limitationOptions),
      focusOptions: this.buildOptions(texts.focusOptions),
      cardioOptions: this.buildOptions(texts.cardioOptions),
      genderOptions: this.buildOptions(texts.genderOptions)
    });

    this.syncSelectedLabels();
  },

  buildOptions(optionMap) {
    return Object.keys(optionMap).map((value) => ({
      value,
      label: optionMap[value]
    }));
  },

  nextStep() {
    if (this.data.currentStep < TOTAL_STEPS) {
      this.setData({ currentStep: this.data.currentStep + 1 });
    }
  },

  prevStep() {
    if (this.data.currentStep > 1) {
      this.setData({ currentStep: this.data.currentStep - 1 });
    }
  },

  onGoalChange(e) {
    this.setData({ "form.goal": this.data.goalOptions[Number(e.detail.value)].value });
    this.syncSelectedLabels();
  },

  onExperienceChange(e) {
    this.setData({ "form.experienceLevel": this.data.experienceOptions[Number(e.detail.value)].value });
    this.syncSelectedLabels();
  },

  onDaysChange(e) {
    this.setData({ "form.daysPerWeek": Number(e.detail.value) });
  },

  onMinutesChange(e) {
    this.setData({ "form.sessionMinutes": Number(e.detail.value) });
  },

  onSceneChange(e) {
    this.setData({ "form.trainingScene": this.data.sceneOptions[Number(e.detail.value)].value });
    this.syncSelectedLabels();
  },

  onSessionOrderChange(e) {
    this.setData({ "form.preferredSessionOrder": this.data.sessionOrderOptions[Number(e.detail.value)].value });
    this.syncSelectedLabels();
  },

  onEquipmentChange(e) {
    const values = e.detail.value?.length ? e.detail.value : ["bodyweight"];
    const map = {};
    values.forEach((v) => { map[v] = true; });
    if (!map.bodyweight) map.bodyweight = true;
    const selectedEquipmentValues = Object.keys(map);
    this.setData({ selectedEquipmentValues, equipmentCheckedMap: map });
  },

  onLimitationsChange(e) {
    const selected = e.detail.value || [];
    const map = {};
    selected.forEach((v) => { map[v] = true; });
    this.setData({ selectedLimitations: selected, limitationCheckedMap: map });
  },

  onPrimaryFocusChange(e) {
    const selected = e.detail.value || [];
    const map = {};
    selected.forEach((v) => { map[v] = true; });
    this.setData({ selectedPrimaryFocus: selected, primaryFocusCheckedMap: map });
  },

  onSecondaryFocusChange(e) {
    this.setData({ selectedSecondaryFocus: e.detail.value || [] });
  },

  onCardioChange(e) {
    const val = this.data.cardioOptions[Number(e.detail.value)].value;
    this.setData({ selectedCardioPreference: val });
    this.syncSelectedLabels();
  },

  onGenderChange(e) {
    const val = this.data.genderOptions[Number(e.detail.value)].value;
    this.setData({ "form.gender": val });
    this.syncSelectedLabels();
  },

  onAgeChange(e) {
    this.setData({ "form.age": e.detail.value });
  },

  onHeightChange(e) {
    this.setData({ "form.heightCm": e.detail.value });
  },

  onWeightChange(e) {
    this.setData({ "form.weightKg": e.detail.value });
  },

  async loadEquipment() {
    try {
      const result = await request({ url: "/api/equipment" });
      const selectedEquipmentValues = (result.data || [])
        .filter((item) => item.available)
        .map((item) => item.equipmentType);

      if (selectedEquipmentValues.length > 0) {
        const map = {};
        selectedEquipmentValues.forEach((v) => { map[v] = true; });
        this.setData({ selectedEquipmentValues, equipmentCheckedMap: map });
      }
    } catch (error) {
      console.error(error);
    }
  },

  async loadProfile() {
    try {
      const result = await request({ url: "/api/users/profile" });
      const profile = result.data;
      if (!profile) return;

      this.setData({
        form: {
          ...this.data.form,
          goal: profile.goal || this.data.form.goal,
          experienceLevel: profile.experienceLevel || this.data.form.experienceLevel,
          daysPerWeek: profile.daysPerWeek || this.data.form.daysPerWeek,
          sessionMinutes: profile.sessionMinutes || this.data.form.sessionMinutes,
          trainingScene: profile.trainingScene || this.data.form.trainingScene,
          preferredSessionOrder: profile.preferredSessionOrder || this.data.form.preferredSessionOrder,
          gender: profile.gender || "",
          age: profile.age || "",
          heightCm: profile.heightCm || "",
          weightKg: profile.weightKg || ""
        },
        selectedLimitations: profile.limitations || [],
        limitationCheckedMap: (profile.limitations || []).reduce((m, v) => { m[v] = true; return m; }, {}),
        selectedPrimaryFocus: profile.primaryFocus || [],
        primaryFocusCheckedMap: (profile.primaryFocus || []).reduce((m, v) => { m[v] = true; return m; }, {}),
        selectedSecondaryFocus: profile.secondaryFocus || [],
        selectedCardioPreference: profile.cardioPreference || "none"
      });
      this.syncSelectedLabels();
    } catch (error) {
      console.error(error);
    }
  },

  submit() {
    const texts = this.data.texts;
    wx.showModal({
      title: texts.saveConfirmTitle,
      content: texts.saveConfirmContent,
      confirmText: texts.saveConfirmOk,
      cancelText: texts.saveConfirmCancel,
      success: (res) => {
        if (res.confirm) {
          this.doSubmit();
        }
      }
    });
  },

  async doSubmit() {
    this.setData({ saving: true });

    try {
      await request({
        url: "/api/users/profile",
        method: "PUT",
        data: {
          ...this.data.form,
          age: this.data.form.age ? Number(this.data.form.age) : null,
          heightCm: this.data.form.heightCm ? Number(this.data.form.heightCm) : null,
          weightKg: this.data.form.weightKg ? Number(this.data.form.weightKg) : null,
          limitations: this.data.selectedLimitations,
          primaryFocus: this.data.selectedPrimaryFocus,
          secondaryFocus: this.data.selectedSecondaryFocus,
          cardioPreference: this.data.selectedCardioPreference
        }
      });

      const equipmentPayload = this.buildEquipmentPayload();
      await request({
        url: "/api/equipment",
        method: "PUT",
        data: { items: equipmentPayload }
      });

      this.setData({ saving: false });
      wx.showToast({ title: this.data.texts.saved, icon: "success" });
      setTimeout(() => {
        wx.navigateBack();
      }, 800);
    } catch (error) {
      this.setData({ saving: false });
      wx.showToast({ title: this.data.texts.failed, icon: "none" });
      console.error(error);
    }
  },

  syncSelectedLabels() {
    const checkedMap = this.data.equipmentCheckedMap || {};
    const selectedEquipmentSummary = this.data.equipmentOptions
      .filter((opt) => checkedMap[opt.value])
      .map((opt) => opt.label)
      .join(", ") || "-";

    const selectedLimitationSummary = this.data.limitationOptions
      .filter((opt) => this.data.selectedLimitations.includes(opt.value))
      .map((opt) => opt.label)
      .join(", ") || this.data.commonText.none || "无";

    const selectedPrimaryFocusSummary = this.data.focusOptions
      .filter((opt) => this.data.selectedPrimaryFocus.includes(opt.value))
      .map((opt) => opt.label)
      .join(", ") || "-";

    this.setData({
      selectedGoalLabel: this.findLabel(this.data.goalOptions, this.data.form.goal),
      selectedExperienceLabel: this.findLabel(this.data.experienceOptions, this.data.form.experienceLevel),
      selectedSceneLabel: this.findLabel(this.data.sceneOptions, this.data.form.trainingScene),
      selectedSessionOrderLabel: this.findLabel(this.data.sessionOrderOptions, this.data.form.preferredSessionOrder),
      selectedCardioLabel: this.findLabel(this.data.cardioOptions, this.data.selectedCardioPreference),
      selectedGenderLabel: this.findLabel(this.data.genderOptions, this.data.form.gender),
      selectedEquipmentSummary,
      selectedLimitationSummary,
      selectedPrimaryFocusSummary
    });
  },

  findLabel(optionMap, currentValue) {
    return optionMap.find((item) => item.value === currentValue)?.label || currentValue;
  },

  buildEquipmentPayload() {
    const presets = {
      bodyweight: {
        equipmentType: "bodyweight", equipmentSubtype: "default", name: "Bodyweight",
        available: true, quantity: 1, weightSystem: "bodyweight",
        minWeightKg: null, maxWeightKg: null, weightStepKg: null,
        microStepSupported: false, barWeightKg: null, plateInventory: null, metadata: null
      },
      dumbbell: {
        equipmentType: "dumbbell", equipmentSubtype: "adjustable", name: "Dumbbell",
        available: true, quantity: 2, weightSystem: "fixed_weight",
        minWeightKg: 2.5, maxWeightKg: 20, weightStepKg: 2.5,
        microStepSupported: false, barWeightKg: null, plateInventory: null, metadata: null
      },
      bench: {
        equipmentType: "bench", equipmentSubtype: "flat", name: "Bench",
        available: true, quantity: 1, weightSystem: "bodyweight",
        minWeightKg: null, maxWeightKg: null, weightStepKg: null,
        microStepSupported: false, barWeightKg: null, plateInventory: null, metadata: null
      },
      pullup_bar: {
        equipmentType: "pullup_bar", equipmentSubtype: "standard", name: "Pull-Up Bar",
        available: true, quantity: 1, weightSystem: "bodyweight",
        minWeightKg: null, maxWeightKg: null, weightStepKg: null,
        microStepSupported: false, barWeightKg: null, plateInventory: null, metadata: null
      },
      barbell: {
        equipmentType: "barbell", equipmentSubtype: "standard", name: "Barbell",
        available: true, quantity: 1, weightSystem: "plate_loaded",
        minWeightKg: 20, maxWeightKg: 100, weightStepKg: 2.5,
        microStepSupported: true, barWeightKg: 20,
        plateInventory: { "1.25": 2, "2.5": 2, "5": 2, "10": 2 }, metadata: null
      },
      treadmill: {
        equipmentType: "treadmill", equipmentSubtype: "motorized", name: "Treadmill",
        available: true, quantity: 1, weightSystem: "cardio_machine",
        minWeightKg: null, maxWeightKg: null, weightStepKg: null,
        microStepSupported: false, barWeightKg: null, plateInventory: null,
        metadata: { inclineLevels: 12 }
      }
    };

    const checkedMap = this.data.equipmentCheckedMap || {};
    const selected = new Set(Object.keys(checkedMap).filter((k) => checkedMap[k]));
    selected.add("bodyweight");
    const payload = Array.from(selected).map((key) => presets[key]).filter(Boolean);
    console.log("[Onboarding] equipment payload:", JSON.stringify(selected.size), Array.from(selected));
    return payload;
  }
});
