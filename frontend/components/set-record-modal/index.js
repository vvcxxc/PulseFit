Component({
  properties: {
    visible: { type: Boolean, value: false },
    title: { type: String, value: "" },
    tip: { type: String, value: "" },
    repsLabel: { type: String, value: "" },
    weightLabel: { type: String, value: "" },
    effortLabel: { type: String, value: "" },
    painLabel: { type: String, value: "" },
    confirmText: { type: String, value: "" },
    cancelText: { type: String, value: "" },
    reps: { type: Number, value: 0 },
    weight: { type: String, value: "" },
    effort: { type: String, value: "normal" },
    pain: { type: Boolean, value: false },
    effortOptions: { type: Array, value: [] },
    currentEffortDisplay: { type: String, value: "" }
  },

  methods: {
    onRepsInput(e) {
      this.triggerEvent("fieldchange", { field: "reps", value: Number(e.detail.value) });
    },

    onWeightInput(e) {
      this.triggerEvent("fieldchange", { field: "weight", value: e.detail.value });
    },

    onEffortPick(e) {
      const opt = this.data.effortOptions[Number(e.detail.value)];
      this.triggerEvent("fieldchange", { field: "effort", value: opt.value });
    },

    onPainToggle(e) {
      this.triggerEvent("fieldchange", { field: "pain", value: !!e.detail.value.length });
    },

    onConfirm() {
      this.triggerEvent("confirm");
    },

    onCancel() {
      this.triggerEvent("cancel");
    },

    onMaskTap() {
      this.triggerEvent("cancel");
    },

    noop() {}
  }
});
