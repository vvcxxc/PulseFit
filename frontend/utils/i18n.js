const LOCALE_KEY = "locale";
const DEFAULT_LOCALE = "zh";

const effortOptionsZh = [
  { value: "easy", label: "\u8f7b\u677e" },
  { value: "normal", label: "\u6b63\u5e38" },
  { value: "hard", label: "\u5403\u529b" },
  { value: "very_hard", label: "\u975e\u5e38\u5403\u529b" }
];

const effortOptionsEn = [
  { value: "easy", label: "Easy" },
  { value: "normal", label: "Normal" },
  { value: "hard", label: "Hard" },
  { value: "very_hard", label: "Very Hard" }
];

const goalMap = {
  muscle_gain: {
    zh: "增肌",
    en: "Muscle Gain"
  },
  fat_loss: {
    zh: "减脂",
    en: "Fat Loss"
  },
  maintenance: {
    zh: "维持",
    en: "Maintenance"
  },
  endurance: {
    zh: "耐力",
    en: "Endurance"
  }
};

const sessionOrderMap = {
  auto: {
    zh: "自动判断",
    en: "Auto"
  },
  strength_first: {
    zh: "先力量后有氧",
    en: "Strength First"
  },
  cardio_first: {
    zh: "先有氧后力量",
    en: "Cardio First"
  },
  mixed: {
    zh: "混合安排",
    en: "Mixed"
  },
  standalone_cardio: {
    zh: "独立有氧",
    en: "Standalone Cardio"
  }
};

const equipmentTypeMap = {
  bodyweight: { zh: "徒手", en: "Bodyweight" },
  dumbbell: { zh: "哑铃", en: "Dumbbell" },
  bench: { zh: "训练凳", en: "Bench" },
  pullup_bar: { zh: "引体向上杆", en: "Pull-Up Bar" },
  barbell: { zh: "杠铃", en: "Barbell" },
  treadmill: { zh: "跑步机", en: "Treadmill" },
  elliptical: { zh: "椭圆机", en: "Elliptical" },
  jump_rope: { zh: "跳绳", en: "Jump Rope" }
};

const exerciseNameMap = {
  "Push Up": {
    zh: "俯卧撑",
    en: "Push Up"
  },
  "Bodyweight Squat": {
    zh: "自重深蹲",
    en: "Bodyweight Squat"
  },
  Plank: {
    zh: "平板支撑",
    en: "Plank"
  },
  "Dumbbell Bench Press": {
    zh: "哑铃卧推",
    en: "Dumbbell Bench Press"
  },
  "One Arm Dumbbell Row": {
    zh: "单臂哑铃划船",
    en: "One Arm Dumbbell Row"
  },
  "Dumbbell Shoulder Press": {
    zh: "哑铃推举",
    en: "Dumbbell Shoulder Press"
  },
  "Pull Up": {
    zh: "引体向上",
    en: "Pull Up"
  },
  "Dumbbell Lateral Raise": {
    zh: "哑铃侧平举",
    en: "Dumbbell Lateral Raise"
  },
  "Treadmill Incline Walk": {
    zh: "跑步机坡走",
    en: "Treadmill Incline Walk"
  },
  "Incline Push Up": { zh: "上斜俯卧撑", en: "Incline Push Up" },
  "Reverse Lunge": { zh: "反向箭步蹲", en: "Reverse Lunge" },
  "Dead Bug": { zh: "死虫式", en: "Dead Bug" },
  "Dumbbell Floor Press": { zh: "哑铃地板卧推", en: "Dumbbell Floor Press" },
  "Bent Over Dumbbell Row": { zh: "俯身哑铃划船", en: "Bent Over Dumbbell Row" },
  "Goblet Squat": { zh: "高脚杯深蹲", en: "Goblet Squat" },
  "Pike Push Up": { zh: "屈体俯卧撑", en: "Pike Push Up" },
  "Dumbbell Front Raise": { zh: "哑铃前平举", en: "Dumbbell Front Raise" },
  "Dumbbell Romanian Deadlift": { zh: "哑铃罗马尼亚硬拉", en: "Dumbbell Romanian Deadlift" },
  "Good Morning": { zh: "早安式体前屈", en: "Good Morning" },
  "Dumbbell Stiff Leg Deadlift": { zh: "哑铃直腿硬拉", en: "Dumbbell Stiff Leg Deadlift" },
  "Bulgarian Split Squat": { zh: "保加利亚分腿蹲", en: "Bulgarian Split Squat" },
  "Dumbbell Step Up": { zh: "哑铃上台阶", en: "Dumbbell Step Up" },
  "Single Leg Romanian Deadlift": { zh: "单腿罗马尼亚硬拉", en: "Single Leg Romanian Deadlift" },
  "Goblet Reverse Lunge": { zh: "高脚杯反向箭步蹲", en: "Goblet Reverse Lunge" },
  "Inverted Row": { zh: "反向划船", en: "Inverted Row" },
  "Chin Up": { zh: "反握引体向上", en: "Chin Up" },
  "Jump Rope": { zh: "跳绳", en: "Jump Rope" },
  "Jumping Jacks": { zh: "开合跳", en: "Jumping Jacks" },
  "Mountain Climbers": { zh: "登山跑", en: "Mountain Climbers" },
  "High Knees": { zh: "高抬腿", en: "High Knees" },
  "Glute Bridge": { zh: "臀桥", en: "Glute Bridge" },
  "Dumbbell Hip Thrust": { zh: "哑铃臀推", en: "Dumbbell Hip Thrust" },
  "Single Leg Glute Bridge": { zh: "单腿臀桥", en: "Single Leg Glute Bridge" },
  "Dumbbell Bicep Curl": { zh: "哑铃弯举", en: "Dumbbell Bicep Curl" },
  "Dumbbell Tricep Extension": { zh: "哑铃臂屈伸", en: "Dumbbell Tricep Extension" },
  "Dumbbell Hammer Curl": { zh: "哑铃锤式弯举", en: "Dumbbell Hammer Curl" },
  "Diamond Push Up": { zh: "钻石俯卧撑", en: "Diamond Push Up" },
  "Bodyweight Row": { zh: "徒手划船", en: "Bodyweight Row" },
  "Arnold Press": { zh: "阿诺德推举", en: "Arnold Press" },
  "Bird Dog": { zh: "鸟狗式", en: "Bird Dog" },
  "Bicycle Crunch": { zh: "自行车卷腹", en: "Bicycle Crunch" },
  "Wall Sit": { zh: "靠墙静蹲", en: "Wall Sit" }
};

const substitutionReasonMap = {
  equipment_unavailable: {
    zh: "当前器材不可用",
    en: "Equipment unavailable"
  },
  pain_flag: {
    zh: "当前动作引发不适",
    en: "Pain or discomfort reported"
  },
  contraindication: {
    zh: "存在禁忌或风险",
    en: "Contraindication or risk detected"
  }
};

const progressionActionMap = {
  increase_weight: {
    zh: "下次加重量",
    en: "Increase Weight"
  },
  keep_weight: {
    zh: "保持当前重量",
    en: "Keep Weight"
  },
  decrease_weight: {
    zh: "先降重量",
    en: "Decrease Weight"
  },
  increase_reps: {
    zh: "下次加次数",
    en: "Increase Reps"
  },
  decrease_reps: {
    zh: "先降次数",
    en: "Decrease Reps"
  },
  increase_sets: {
    zh: "增加组数",
    en: "Increase Sets"
  },
  deload: {
    zh: "安排减量周",
    en: "Deload"
  }
};

const movementPatternMap = {
  horizontal_push: { zh: "水平推", en: "Horizontal Push" },
  horizontal_pull: { zh: "水平拉", en: "Horizontal Pull" },
  vertical_push: { zh: "垂直推", en: "Vertical Push" },
  vertical_pull: { zh: "垂直拉", en: "Vertical Pull" },
  knee_dominant: { zh: "膝主导", en: "Knee Dominant" },
  hip_hinge: { zh: "髋铰链", en: "Hip Hinge" },
  single_leg: { zh: "单腿", en: "Single Leg" },
  core: { zh: "核心", en: "Core" },
  cardio: { zh: "有氧", en: "Cardio" },
  glute_isolation: { zh: "臀部孤立", en: "Glute Isolation" },
  arm_isolation: { zh: "手臂孤立", en: "Arm Isolation" },
  shoulder_isolation: { zh: "肩部孤立", en: "Shoulder Isolation" }
};

const messages = {
  common: {
    zh: {
      languageToggle: "\u4e2d\u6587",
      loading: "\u52a0\u8f7d\u4e2d",
      notAvailable: "\u6682\u65e0",
      none: "\u65e0",
      skipped: "\u5df2\u8df3\u8fc7",
      done: "\u5df2\u5b8c\u6210",
      notCompleted: "\u672a\u5b8c\u6210"
    },
    en: {
      languageToggle: "EN",
      loading: "Loading",
      notAvailable: "N/A",
      none: "None",
      skipped: "Skipped",
      done: "Done",
      notCompleted: "Incomplete"
    }
  },
  app: {
    zh: {
      authFailed: "\u767b\u5f55\u5931\u8d25\uff0c\u8bf7\u786e\u8ba4\u540e\u7aef\u670d\u52a1\u5df2\u542f\u52a8\u3002"
    },
    en: {
      authFailed: "Login failed. Please make sure the backend service is running."
    }
  },
  index: {
    zh: {
      subtitle: "\u6839\u636e\u7528\u6237\u753b\u50cf\u3001\u5668\u6750\u6761\u4ef6\u548c\u8bad\u7ec3\u72b6\u6001\uff0c\u751f\u6210\u7ed3\u6784\u5316\u7684\u6bcf\u65e5\u8bad\u7ec3\u8ba1\u5212\u3002",
      featuresTitle: "\u6838\u5fc3\u80fd\u529b",
      features: [
        "\u6309\u5668\u6750\u548c\u76ee\u6807\u751f\u6210\u6bcf\u65e5\u8bad\u7ec3\u8ba1\u5212",
        "\u5f15\u5bfc\u7ec4\u95f4\u4f11\u606f\u4e0e\u8bad\u7ec3\u8282\u594f",
        "\u8bb0\u5f55\u7ec4\u6570\u3001\u6b21\u6570\u548c\u91cd\u91cf\u5e76\u652f\u6301\u9012\u8fdb"
      ],
      statusTitle: "\u5f53\u524d\u72b6\u6001",
      tagShell: "\u5c0f\u7a0b\u5e8f\u57fa\u7840\u58f3\u5df2\u5c31\u7eea",
      tagBackend: "\u540e\u7aef\u767b\u5f55\u3001\u753b\u50cf\u3001\u8bad\u7ec3\u6d41\u7a0b\u5df2\u63a5\u901a",
      authReady: "\u9274\u6743\u72b6\u6001\uff1a\u5df2\u5c31\u7eea",
      authNotReady: "\u9274\u6743\u72b6\u6001\uff1a\u672a\u5c31\u7eea",
      startOnboarding: "\u5f00\u59cb\u5f15\u5bfc",
      openWorkout: "\u6253\u5f00\u8bad\u7ec3",
      localMode: "\u672c\u5730\u6a21\u5f0f",
      normalMode: "\u5e38\u89c4\u6a21\u5f0f",
      localModeTag: "\u672c\u5730\u6a21\u5f0f - \u6570\u636e\u4ec5\u4fdd\u5b58\u5728\u8bbe\u5907",
      modeSwitchTitle: "\u5207\u6362\u6a21\u5f0f",
      modeSwitchToLocal: "\u5207\u6362\u5230\u672c\u5730\u6a21\u5f0f\u540e\uff0c\u6570\u636e\u5c06\u4fdd\u5b58\u5728\u672c\u5730\u3002\u5e94\u7528\u5c06\u91cd\u65b0\u542f\u52a8\u3002",
      modeSwitchToNormal: "\u5207\u6362\u5230\u5e38\u89c4\u6a21\u5f0f\u540e\uff0c\u6570\u636e\u5c06\u540c\u6b65\u5230\u4e91\u7aef\u3002\u5e94\u7528\u5c06\u91cd\u65b0\u542f\u52a8\u3002"
    },
    en: {
      subtitle: "Generate structured daily workouts from user profile, equipment, and training state.",
      featuresTitle: "Core Features",
      features: [
        "Generate a daily workout plan from equipment and goals",
        "Guide rest intervals and workout pacing",
        "Track sets, reps, and weight progression"
      ],
      statusTitle: "Current Status",
      tagShell: "Mini program shell ready",
      tagBackend: "Backend auth, profile, and workout flow connected",
      authReady: "Auth: Ready",
      authNotReady: "Auth: Not Ready",
      startOnboarding: "Start Onboarding",
      openWorkout: "Open Workout",
      localMode: "Local Mode",
      normalMode: "Normal Mode",
      localModeTag: "Local Mode - Data saved on device only",
      modeSwitchTitle: "Switch Mode",
      modeSwitchToLocal: "Switching to local mode. Data will be stored on device. App will restart.",
      modeSwitchToNormal: "Switching to normal mode. Data will sync to cloud. App will restart."
    }
  },
  onboarding: {
    zh: {
      stepIndicator: "\u6b65\u9aa4",
      next: "\u4e0b\u4e00\u6b65",
      prev: "\u4e0a\u4e00\u6b65",
      step1Title: "\u8bad\u7ec3\u76ee\u6807",
      step1Subtitle: "\u9009\u62e9\u4f60\u7684\u4e3b\u8981\u8bad\u7ec3\u76ee\u6807",
      step2Title: "\u7ecf\u9a8c\u6c34\u5e73",
      step2Subtitle: "\u9009\u62e9\u4f60\u7684\u8bad\u7ec3\u7ecf\u9a8c",
      step3Title: "\u8bad\u7ec3\u5b89\u6392",
      step3Subtitle: "\u8bbe\u7f6e\u6bcf\u5468\u8bad\u7ec3\u9891\u7387\u548c\u65f6\u957f",
      step4Title: "\u8bad\u7ec3\u504f\u597d",
      step4Subtitle: "\u9009\u62e9\u8bad\u7ec3\u573a\u666f\u548c\u987a\u5e8f",
      step5Title: "\u53ef\u7528\u5668\u6750",
      step5Subtitle: "\u5148\u9009\u5f53\u524d\u6700\u5e38\u7528\u7684\u5668\u6750\uff0c\u7528\u4e8e\u751f\u6210\u8ba1\u5212\u3002",
      step6Title: "\u8eab\u4f53\u9650\u5236",
      step6Subtitle: "\u5982\u6709\u4ee5\u4e0b\u60c5\u51b5\u8bf7\u52fe\u9009\uff0c\u8ba1\u5212\u4f1a\u81ea\u52a8\u907f\u5f00\u76f8\u5173\u52a8\u4f5c\u3002",
      step7Title: "\u8bad\u7ec3\u504f\u597d",
      step7Subtitle: "\u544a\u8bc9\u6211\u4eec\u4f60\u6700\u60f3\u7ec3\u4ec0\u4e48",
      step8Title: "\u57fa\u672c\u4fe1\u606f",
      step8Subtitle: "\u53ef\u9009\u586b\u5199\uff0c\u6709\u52a9\u4e8e\u66f4\u7cbe\u51c6\u5730\u63a8\u8350\u91cd\u91cf\u548c\u8bad\u7ec3\u91cf\u3002",
      step9Title: "\u786e\u8ba4\u63d0\u4ea4",
      step9Subtitle: "\u68c0\u67e5\u4f60\u7684\u8bad\u7ec3\u753b\u50cf\uff0c\u786e\u8ba4\u65e0\u8bef\u540e\u63d0\u4ea4\u3002",
      goal: "\u76ee\u6807",
      experience: "\u7ecf\u9a8c\u7b49\u7ea7",
      daysPerWeek: "\u6bcf\u5468\u8bad\u7ec3\u5929\u6570",
      sessionMinutes: "\u5355\u6b21\u65f6\u957f\uff08\u5206\u949f\uff09",
      scene: "\u8bad\u7ec3\u573a\u666f",
      sessionOrder: "\u8bad\u7ec3\u987a\u5e8f",
      equipment: "\u53ef\u7528\u5668\u6750",
      saveAndGenerate: "\u4fdd\u5b58",
      saveConfirmTitle: "\u786e\u8ba4\u4fdd\u5b58",
      saveConfirmContent: "\u8bad\u7ec3\u753b\u50cf\u5c06\u5728\u4e0b\u4e00\u6b21\u751f\u6210\u8ba1\u5212\u65f6\u751f\u6548\u3002",
      saveConfirmOk: "\u786e\u8ba4",
      saveConfirmCancel: "\u53d6\u6d88",
      saved: "\u4fdd\u5b58\u6210\u529f",
      failed: "\u4fdd\u5b58\u5931\u8d25\uff0c\u8bf7\u91cd\u8bd5\u3002",
      limitationsLabel: "\u8eab\u4f53\u9650\u5236",
      primaryFocusLabel: "\u91cd\u70b9\u90e8\u4f4d",
      secondaryFocusLabel: "\u6b21\u8981\u90e8\u4f4d",
      cardioPreferenceLabel: "\u6709\u6c27\u504f\u597d",
      genderLabel: "\u6027\u522b",
      ageLabel: "\u5e74\u9f84",
      heightLabel: "\u8eab\u9ad8(cm)",
      weightLabel: "\u4f53\u91cd(kg)",
      noneSelected: "\u65e0",
      goalOptions: {
        muscle_gain: "\u589e\u808c",
        fat_loss: "\u51cf\u8102",
        maintenance: "\u7ef4\u6301",
        endurance: "\u8010\u529b"
      },
      experienceOptions: {
        beginner: "\u65b0\u624b",
        novice: "\u5165\u95e8",
        intermediate: "\u4e2d\u7ea7",
        advanced: "\u9ad8\u7ea7"
      },
      sceneOptions: {
        home: "\u5bb6\u5ead",
        gym: "\u5065\u8eab\u623f",
        mixed: "\u6df7\u5408"
      },
      sessionOrderOptions: {
        auto: "\u81ea\u52a8\u5224\u65ad",
        strength_first: "\u5148\u529b\u91cf\u540e\u6709\u6c27",
        cardio_first: "\u5148\u6709\u6c27\u540e\u529b\u91cf"
      },
      equipmentOptions: {
        bodyweight: "\u5f92\u624b",
        dumbbell: "\u54d1\u94c3",
        bench: "\u8bad\u7ec3\u51f3",
        pullup_bar: "\u5f15\u4f53\u5411\u4e0a\u6746",
        barbell: "\u6760\u94c3",
        treadmill: "\u8dd1\u6b65\u673a"
      },
      limitationOptions: {
        knee_issue: "\u819d\u76d6\u95ee\u9898",
        shoulder_issue: "\u80a9\u90e8\u95ee\u9898",
        low_back_issue: "\u8170\u690e\u95ee\u9898",
        wrist_issue: "\u624b\u8155\u95ee\u9898",
        elbow_issue: "\u8098\u90e8\u95ee\u9898"
      },
      focusOptions: {
        chest: "\u80f8",
        back: "\u80cc",
        shoulders: "\u80a9",
        arms: "\u624b\u81c2",
        core: "\u6838\u5fc3",
        legs: "\u817f",
        glutes: "\u81c0"
      },
      cardioOptions: {
        none: "\u4e0d\u9700\u8981\u6709\u6c27",
        light: "\u8f7b\u5ea6\u6709\u6c27",
        moderate: "\u4e2d\u5ea6\u6709\u6c27",
        intense: "\u9ad8\u5f3a\u5ea6\u6709\u6c27"
      },
      genderOptions: {
        male: "\u7537",
        female: "\u5973"
      }
    },
    en: {
      stepIndicator: "Step",
      next: "Next",
      prev: "Back",
      step1Title: "Training Goal",
      step1Subtitle: "Choose your primary training goal",
      step2Title: "Experience Level",
      step2Subtitle: "Choose your training experience",
      step3Title: "Training Schedule",
      step3Subtitle: "Set your weekly frequency and session length",
      step4Title: "Training Preferences",
      step4Subtitle: "Choose your training scene and order",
      step5Title: "Available Equipment",
      step5Subtitle: "Pick the equipment you use most often for plan generation.",
      step6Title: "Physical Limitations",
      step6Subtitle: "Check any that apply. The plan will avoid related movements.",
      step7Title: "Training Focus",
      step7Subtitle: "Tell us what you want to train most",
      step8Title: "Basic Info",
      step8Subtitle: "Optional. Helps us recommend weights and volume more accurately.",
      step9Title: "Confirm & Submit",
      step9Subtitle: "Review your training profile and submit.",
      goal: "Goal",
      experience: "Experience",
      daysPerWeek: "Days Per Week",
      sessionMinutes: "Session Minutes",
      scene: "Training Scene",
      sessionOrder: "Session Order",
      equipment: "Available Equipment",
      saveAndGenerate: "Save",
      saveConfirmTitle: "Confirm Save",
      saveConfirmContent: "Changes will take effect on the next workout generation.",
      saveConfirmOk: "Confirm",
      saveConfirmCancel: "Cancel",
      saved: "Saved",
      failed: "Save failed. Please try again.",
      limitationsLabel: "Limitations",
      primaryFocusLabel: "Primary Focus",
      secondaryFocusLabel: "Secondary Focus",
      cardioPreferenceLabel: "Cardio Preference",
      genderLabel: "Gender",
      ageLabel: "Age",
      heightLabel: "Height (cm)",
      weightLabel: "Weight (kg)",
      noneSelected: "None",
      goalOptions: {
        muscle_gain: "Muscle Gain",
        fat_loss: "Fat Loss",
        maintenance: "Maintenance",
        endurance: "Endurance"
      },
      experienceOptions: {
        beginner: "Beginner",
        novice: "Novice",
        intermediate: "Intermediate",
        advanced: "Advanced"
      },
      sceneOptions: {
        home: "Home",
        gym: "Gym",
        mixed: "Mixed"
      },
      sessionOrderOptions: {
        auto: "Auto",
        strength_first: "Strength First",
        cardio_first: "Cardio First"
      },
      equipmentOptions: {
        bodyweight: "Bodyweight",
        dumbbell: "Dumbbell",
        bench: "Bench",
        pullup_bar: "Pull-Up Bar",
        barbell: "Barbell",
        treadmill: "Treadmill"
      },
      limitationOptions: {
        knee_issue: "Knee Issue",
        shoulder_issue: "Shoulder Issue",
        low_back_issue: "Low Back Issue",
        wrist_issue: "Wrist Issue",
        elbow_issue: "Elbow Issue"
      },
      focusOptions: {
        chest: "Chest",
        back: "Back",
        shoulders: "Shoulders",
        arms: "Arms",
        core: "Core",
        legs: "Legs",
        glutes: "Glutes"
      },
      cardioOptions: {
        none: "No Cardio",
        light: "Light Cardio",
        moderate: "Moderate Cardio",
        intense: "High Intensity Cardio"
      },
      genderOptions: {
        male: "Male",
        female: "Female"
      }
    }
  },
  workout: {
    zh: {
      title: "\u4eca\u65e5\u8bad\u7ec3",
      emptySubtitle: "\u6b63\u5728\u52a0\u8f7d\u5f53\u524d\u8ba1\u5212",
      durationUnit: "\u5206\u949f",
      fatigueMode: "\u5f53\u524d\u72b6\u6001",
      overviewTitle: "\u8ba1\u5212\u6982\u89c8",
      warmupYes: "\u70ed\u8eab\uff1a\u662f",
      warmupNo: "\u70ed\u8eab\uff1a\u5426",
      exercises: "\u52a8\u4f5c\u6570",
      startWorkout: "\u5f00\u59cb\u8bad\u7ec3",
      continueWorkout: "\u7ee7\u7eed\u8bad\u7ec3",
      regenerate: "\u91cd\u65b0\u751f\u6210",
      viewSummary: "\u67e5\u770b\u603b\u7ed3",
      resumeTitle: "\u672a\u5b8c\u6210\u8bad\u7ec3",
      resumeProgress: "\u5b8c\u6210\u52a8\u4f5c",
      noWorkout: "\u4eca\u5929\u8fd8\u6ca1\u6709\u8bad\u7ec3\u8ba1\u5212\uff0c\u8bf7\u5148\u5b8c\u6210\u5f15\u5bfc\u5e76\u751f\u6210\u3002",
      regenerateConfirmTitle: "\u91cd\u65b0\u751f\u6210",
      regenerateConfirmContent: "\u5f53\u524d\u8bad\u7ec3\u5c1a\u672a\u5b8c\u6210\uff0c\u91cd\u65b0\u751f\u6210\u5c06\u8986\u76d6\u5f53\u524d\u8ba1\u5212\u3002",
      regenerateConfirmOk: "\u786e\u8ba4",
      regenerateConfirmCancel: "\u53d6\u6d88",
      generateFailed: "\u751f\u6210\u5931\u8d25\uff0c\u8bf7\u91cd\u8bd5\u3002",
      startFailed: "\u5f00\u59cb\u8bad\u7ec3\u5931\u8d25\uff0c\u8bf7\u91cd\u8bd5\u3002",
      summaryUnavailable: "\u5f53\u524d\u6ca1\u6709\u53ef\u7528\u7684\u8bad\u7ec3\u8fdb\u5ea6\u53ef\u4ee5\u603b\u7ed3\u3002",
      fatigueModeOptions: {
        normal: "\u6b63\u5e38",
        tired: "\u6709\u70b9\u7d2f",
        time_limited: "\u65f6\u95f4\u7d27",
        pain_caution: "\u75bc\u75db\u8c28\u614e"
      }
    },
    en: {
      title: "Today's Workout",
      emptySubtitle: "Loading current plan",
      durationUnit: "min",
      fatigueMode: "Current State",
      overviewTitle: "Plan Overview",
      warmupYes: "Warmup: Yes",
      warmupNo: "Warmup: No",
      exercises: "Exercises",
      startWorkout: "Start Workout",
      continueWorkout: "Continue Workout",
      regenerate: "Regenerate",
      viewSummary: "View Summary",
      resumeTitle: "Unfinished Workout",
      resumeProgress: "Exercises Done",
      noWorkout: "No workout for today. Finish onboarding and generate one first.",
      regenerateConfirmTitle: "Regenerate",
      regenerateConfirmContent: "Current workout is unfinished. Regenerating will replace it.",
      regenerateConfirmOk: "Confirm",
      regenerateConfirmCancel: "Cancel",
      generateFailed: "Generate failed. Please try again.",
      startFailed: "Start failed. Please try again.",
      summaryUnavailable: "No active workout progress is available for summary.",
      fatigueModeOptions: {
        normal: "Normal",
        tired: "Tired",
        time_limited: "Short On Time",
        pain_caution: "Pain Caution"
      }
    }
  },
  warmup: {
    zh: {
      title: "\u70ed\u8eab\u6a21\u5757",
      progress: "\u5df2\u5b8c\u6210",
      markDone: "\u6807\u8bb0\u5b8c\u6210",
      done: "\u5df2\u5b8c\u6210",
      item1: "\u5feb\u8d70 3 \u5206\u949f",
      item2: "\u80a9\u3001\u80f8\u3001\u80cc\u52a8\u6001\u6d3b\u52a8 2 \u5206\u949f",
      item3: "\u4e3b\u52a8\u4f5c\u70ed\u8eab\u7ec4 2 \u7ec4",
      enterWorkout: "\u8fdb\u5165\u6b63\u5f0f\u8bad\u7ec3",
      skipWarmup: "\u8df3\u8fc7\u70ed\u8eab"
    },
    en: {
      title: "Warmup Block",
      progress: "Completed",
      markDone: "Mark Done",
      done: "Done",
      item1: "Brisk walk for 3 minutes",
      item2: "Dynamic shoulder, chest, and back mobility for 2 minutes",
      item3: "2 warmup sets for the main lift",
      enterWorkout: "Enter Main Workout",
      skipWarmup: "Skip Warmup"
    }
  },
  exercise: {
    zh: {
      setProgress: "\u5f53\u524d\u7ec4\u6570",
      targetReps: "\u76ee\u6807\u6b21\u6570",
      suggestedWeight: "\u5efa\u8bae\u91cd\u91cf",
      instructionSummary: "\u52a8\u4f5c\u63d0\u793a",
      difficultyLevel: "\u96be\u5ea6",
      restStrategy: "\u4f11\u606f\u7b56\u7565",
      restSeconds: "\u4f11\u606f\u65f6\u957f",
      recordTitle: "\u672c\u7ec4\u8bb0\u5f55",
      preStartTitle: "\u672c\u7ec4\u51c6\u5907",
      preStartHint: "\u5148\u770b\u5b8c\u52a8\u4f5c\u8981\u70b9\u548c\u76ee\u6807\uff0c\u70b9\u51fb\u4e0b\u65b9\u6309\u94ae\u5f00\u59cb\u672c\u7ec4\uff0c\u7136\u540e\u518d\u8bb0\u5f55\u5b9e\u9645\u8868\u73b0\u3002",
      actualReps: "\u5b9e\u9645\u6b21\u6570",
      actualWeight: "\u5b9e\u9645\u91cd\u91cf",
      effort: "\u4e3b\u89c2\u5f3a\u5ea6",
      painFlag: "\u672c\u7ec4\u6709\u75bc\u75db\u6216\u4e0d\u9002",
      startSet: "\u5f00\u59cb\u672c\u7ec4",
      completeSet: "\u5b8c\u6210\u672c\u7ec4",
      recordTip: "\u8bb0\u5f55\u672c\u7ec4\u5b9e\u9645\u8868\u73b0\uff0c\u53ef\u4fee\u6539\u540e\u786e\u8ba4\u3002",
      recordConfirm: "\u786e\u8ba4\u63d0\u4ea4",
      recordCancel: "\u8fd4\u56de",
      skipExercise: "\u8df3\u8fc7\u52a8\u4f5c",
      skipConfirmTitle: "\u786e\u8ba4\u8df3\u8fc7",
      skipConfirmContent: "\u8df3\u8fc7\u540e\u8be5\u52a8\u4f5c\u5c06\u4e0d\u4f1a\u8bb0\u5f55\u6210\u7ee9\uff0c\u4e14\u4e0d\u5f71\u54cd\u4e0b\u6b21\u8bad\u7ec3\u8ba1\u5212\u3002\u786e\u5b9a\u8df3\u8fc7\u5417\uff1f",
      skipConfirmOk: "\u786e\u5b9a\u8df3\u8fc7",
      skipConfirmCancel: "\u7ee7\u7eed\u8bad\u7ec3",
      saveFailed: "\u4fdd\u5b58\u672c\u7ec4\u8bb0\u5f55\u5931\u8d25\u3002",
      skipFailed: "\u8df3\u8fc7\u52a8\u4f5c\u5931\u8d25\u3002",
      substitutionTitle: "\u66ff\u4ee3\u52a8\u4f5c\u5efa\u8bae",
      substitutionHint: "\u5982\u679c\u5f53\u524d\u52a8\u4f5c\u4e0d\u9002\uff0c\u53ef\u4ee5\u76f4\u63a5\u6362\u6210\u66ff\u4ee3\u52a8\u4f5c\u3002",
      loadSubstitutions: "\u67e5\u770b\u66ff\u4ee3\u52a8\u4f5c",
      noSubstitutions: "\u6682\u65f6\u6ca1\u627e\u5230\u53ef\u7528\u7684\u66ff\u4ee3\u52a8\u4f5c\u3002",
      replaceAction: "\u66ff\u6362",
      replaceFailed: "\u66ff\u6362\u52a8\u4f5c\u5931\u8d25\u3002",
      restStrategyMap: {
        rest_only: "\u7eaf\u4f11\u606f",
        active_recovery: "\u7b80\u5355\u6709\u6c27\u7a7f\u63d2",
        mobility_breathing: "\u547c\u5438\u4e0e\u6d3b\u52a8",
        manual_continue: "\u624b\u52a8\u7ee7\u7eed"
      },
      difficultyLevelMap: {
        beginner: "\u65b0\u624b",
        novice: "\u5165\u95e8",
        intermediate: "\u4e2d\u7ea7",
        advanced: "\u9ad8\u7ea7"
      },
      effortOptions: effortOptionsZh,
      effortLabelMap: {
        easy: "\u8f7b\u677e",
        normal: "\u6b63\u5e38",
        hard: "\u5403\u529b",
        very_hard: "\u975e\u5e38\u5403\u529b"
      }
    },
    en: {
      setProgress: "Current Set",
      targetReps: "Target Reps",
      suggestedWeight: "Suggested Weight",
      instructionSummary: "Instruction",
      difficultyLevel: "Difficulty",
      restStrategy: "Rest Strategy",
      restSeconds: "Rest Duration",
      recordTitle: "Set Record",
      preStartTitle: "Set Ready",
      preStartHint: "Review the movement and target first. Start the set below, then record your actual performance.",
      actualReps: "Actual Reps",
      actualWeight: "Actual Weight",
      effort: "Effort",
      painFlag: "Pain or discomfort in this set",
      startSet: "Start Set",
      completeSet: "Complete Set",
      recordTip: "Record your actual performance for this set. You can adjust before confirming.",
      recordConfirm: "Confirm",
      recordCancel: "Back",
      skipExercise: "Skip Exercise",
      skipConfirmTitle: "Confirm Skip",
      skipConfirmContent: "This exercise will not be recorded. It won't affect your next workout plan. Are you sure?",
      skipConfirmOk: "Skip",
      skipConfirmCancel: "Continue",
      saveFailed: "Failed to save this set.",
      skipFailed: "Failed to skip this exercise.",
      substitutionTitle: "Substitution Suggestions",
      substitutionHint: "If the current movement feels wrong, replace it with a safer alternative.",
      loadSubstitutions: "Load Substitutions",
      noSubstitutions: "No substitutions are available right now.",
      replaceAction: "Replace",
      replaceFailed: "Failed to replace this exercise.",
      restStrategyMap: {
        rest_only: "Rest Only",
        active_recovery: "Active Recovery",
        mobility_breathing: "Mobility & Breathing",
        manual_continue: "Manual Continue"
      },
      difficultyLevelMap: {
        beginner: "Beginner",
        novice: "Novice",
        intermediate: "Intermediate",
        advanced: "Advanced"
      },
      effortOptions: effortOptionsEn,
      effortLabelMap: {
        easy: "Easy",
        normal: "Normal",
        hard: "Hard",
        very_hard: "Very Hard"
      }
    }
  },
  rest: {
    zh: {
      title: "\u7ec4\u95f4\u5012\u8ba1\u65f6",
      currentExercise: "\u5f53\u524d\u52a8\u4f5c\uff1a",
      strategyTitle: "\u4f11\u606f\u7b56\u7565",
      strategyBodyPrefix: "\u7eaf\u4f11\u606f\uff0c\u51c6\u5907\u4e0b\u4e00\u7ec4\u3002\u5269\u4f59",
      strategyBodySuffix: "\u79d2\u3002",
      setProgress: "\u7ec4\u8fdb\u5ea6",
      backToWorkout: "\u8fd4\u56de\u8bad\u7ec3",
      skipCountdown: "\u8df3\u8fc7\u5012\u8ba1\u65f6",
      nextSet: "\u5f00\u59cb\u4e0b\u4e00\u7ec4"
    },
    en: {
      title: "Rest Countdown",
      currentExercise: "Current exercise:",
      strategyTitle: "Rest Strategy",
      strategyBodyPrefix: "Full rest before the next set. Remaining",
      strategyBodySuffix: "seconds.",
      setProgress: "Set Progress",
      backToWorkout: "Back To Workout",
      skipCountdown: "Skip Countdown",
      nextSet: "Next Set"
    }
  },
  cardio: {
    zh: {
      title: "\u8bad\u7ec3\u540e\u6709\u6c27",
      subtitle: "\u5b8c\u6210\u529b\u91cf\u8bad\u7ec3\u540e\uff0c\u8865\u4e0a\u4e00\u6bb5\u8f7b\u4e2d\u5ea6\u6709\u6c27\u3002",
      preStrengthTitle: "\u8bad\u7ec3\u524d\u6709\u6c27",
      preStrengthSubtitle: "\u5148\u5b8c\u6210\u4e00\u6bb5\u8f7b\u4e2d\u5ea6\u6709\u6c27\uff0c\u7136\u540e\u518d\u8fdb\u5165\u529b\u91cf\u8bad\u7ec3\u3002",
      postStrengthTitle: "\u8bad\u7ec3\u540e\u6709\u6c27",
      postStrengthSubtitle: "\u5b8c\u6210\u529b\u91cf\u8bad\u7ec3\u540e\uff0c\u8865\u4e0a\u4e00\u6bb5\u8f7b\u4e2d\u5ea6\u6709\u6c27\u3002",
      standaloneTitle: "\u72ec\u7acb\u6709\u6c27",
      standaloneSubtitle: "\u4eca\u5929\u7684\u4e3b\u8bfe\u5c31\u662f\u8fd9\u6bb5\u6709\u6c27\uff0c\u5b8c\u6210\u540e\u76f4\u63a5\u6536\u5c3e\u3002",
      item1: "\u53ef\u6839\u636e\u673a\u5668\u63d0\u793a\u8c03\u6574\u901f\u5ea6\u3001\u963b\u529b\u6216\u5761\u5ea6",
      item2: "\u5f3a\u5ea6\u4ee5\u80fd\u8bf4\u77ed\u53e5\u4f46\u7565\u5598\u4e3a\u5b9c",
      item3: "\u5b8c\u6210\u540e\u8bb0\u5f55\u5b9e\u9645\u65f6\u957f",
      actualDuration: "\u5b9e\u9645\u6709\u6c27\u65f6\u957f\uff08\u5206\u949f\uff09",
      complete: "\u5b8c\u6210\u6709\u6c27\u5e76\u67e5\u770b\u603b\u7ed3",
      continueStrength: "\u5b8c\u6210\u6709\u6c27\u5e76\u8fdb\u5165\u529b\u91cf\u8bad\u7ec3"
    },
    en: {
      title: "Post-Workout Cardio",
      subtitle: "Add a light-to-moderate cardio block after your strength session.",
      preStrengthTitle: "Pre-Workout Cardio",
      preStrengthSubtitle: "Finish a light cardio block first, then move into your strength session.",
      postStrengthTitle: "Post-Workout Cardio",
      postStrengthSubtitle: "Add a light-to-moderate cardio block after your strength session.",
      standaloneTitle: "Standalone Cardio",
      standaloneSubtitle: "Cardio is the main session today. Finish it and close out the workout.",
      item1: "Adjust speed, resistance, or incline based on the machine prompt",
      item2: "Target an intensity where short phrases are still possible",
      item3: "Record the actual duration when you finish",
      actualDuration: "Actual Cardio Duration (min)",
      complete: "Finish Cardio And View Summary",
      continueStrength: "Finish Cardio And Start Strength"
    }
  },
  summary: {
    zh: {
      title: "\u8bad\u7ec3\u603b\u7ed3",
      subtitle: "\u672c\u6b21\u8bad\u7ec3\u7684\u6838\u5fc3\u6570\u636e\u5df2\u6c47\u603b\u3002",
      empty: "\u5f53\u524d\u6ca1\u6709\u6d3b\u8dc3\u7684\u8bad\u7ec3\u4f1a\u8bdd\u3002",
      sectionTitle: "\u672c\u6b21\u603b\u7ed3",
      progressionTitle: "\u4e0b\u6b21\u5efa\u8bae",
      totalDurationPrefix: "\u603b\u65f6\u957f\uff1a",
      completedExercisesPrefix: "\u5b8c\u6210\u52a8\u4f5c\uff1a",
      completedSetsPrefix: "\u5b8c\u6210\u7ec4\u6570\uff1a",
      cardioPrefix: "\u6709\u6c27\u5b8c\u6210\uff1a",
      durationUnit: "\u5206\u949f",
      nextSuggestion: "\u4e0b\u6b21\u5efa\u8bae\uff1a\u5982\u679c\u672c\u6b21\u52a8\u4f5c\u7a33\u5b9a\u5b8c\u6210\uff0c\u4e0b\u6b21\u53ef\u4f18\u5148\u52a0 1 \u6b21\u6216\u5fae\u91cf\u52a0\u91cd\u3002",
      finishWorkout: "\u5b8c\u6210\u8bad\u7ec3",
      backToWorkout: "\u8fd4\u56de\u9996\u9875",
      progressionEmpty: "\u6682\u65f6\u8fd8\u6ca1\u6709\u53ef\u7528\u7684\u9012\u8fdb\u5efa\u8bae\u3002",
      completedHint: "\u672c\u6b21\u8bad\u7ec3\u5df2\u5b8c\u6210\uff0c\u53ef\u76f4\u63a5\u8fd4\u56de\u4eca\u65e5\u8bad\u7ec3\u9875\u3002",
      finishFailed: "\u63d0\u4ea4\u8bad\u7ec3\u603b\u7ed3\u5931\u8d25\u3002"
    },
    en: {
      title: "Workout Summary",
      subtitle: "Your core workout data is summarized below.",
      empty: "There is no active workout session.",
      sectionTitle: "Session Summary",
      progressionTitle: "Next Progression",
      totalDurationPrefix: "Total Duration:",
      completedExercisesPrefix: "Completed Exercises:",
      completedSetsPrefix: "Completed Sets:",
      cardioPrefix: "Cardio:",
      durationUnit: "min",
      nextSuggestion: "Next suggestion: if this session felt stable, add 1 rep or a small weight increase next time.",
      finishWorkout: "Finish Workout",
      backToWorkout: "Back To Home",
      progressionEmpty: "No progression suggestion is available yet.",
      completedHint: "This workout has been completed.",
      finishFailed: "Failed to submit the workout summary."
    }
  },
  profile: {
    zh: {
      title: "我的",
      profileTitle: "训练画像",
      goal: "目标",
      experience: "经验",
      schedule: "频率",
      daysUnit: "天/周",
      minutesUnit: "分钟/次",
      scene: "场景",
      order: "顺序",
      equipmentTitle: "可用器材",
      statsTitle: "训练统计",
      totalSessions: "总训练次数",
      completedSessions: "已完成",
      editProfile: "编辑训练画像",
      noProfile: "尚未完成引导，请先设置训练画像。",
      goOnboarding: "去设置",
      historyTitle: "训练历史",
      historyExercises: "个动作",
      historyMinUnit: "分钟",
      noHistory: "暂无训练记录",
      filterAll: "全部",
      filter7d: "近7天",
      filter30d: "近30天",
      filter90d: "近90天",
      statusCompleted: "已完成",
      statusInProgress: "进行中",
      statusAbandoned: "未完成",
      detailTitle: "训练明细",
      detailCompleted: "已完成",
      detailClose: "关闭"
    },
    en: {
      title: "Profile",
      profileTitle: "Training Profile",
      goal: "Goal",
      experience: "Experience",
      schedule: "Schedule",
      daysUnit: "days/week",
      minutesUnit: "min/session",
      scene: "Scene",
      order: "Order",
      equipmentTitle: "Equipment",
      statsTitle: "Training Stats",
      totalSessions: "Total Sessions",
      completedSessions: "Completed",
      editProfile: "Edit Profile",
      noProfile: "Onboarding not completed. Set up your training profile first.",
      goOnboarding: "Set Up",
      historyTitle: "Training History",
      historyExercises: "exercises",
      historyMinUnit: "min",
      noHistory: "No training records yet",
      filterAll: "All",
      filter7d: "Last 7 Days",
      filter30d: "Last 30 Days",
      filter90d: "Last 90 Days",
      statusCompleted: "Completed",
      statusInProgress: "In Progress",
      statusAbandoned: "Incomplete",
      detailTitle: "Workout Detail",
      detailCompleted: "Completed",
      detailClose: "Close"
    }
  }
};

function getLocale() {
  const locale = wx.getStorageSync(LOCALE_KEY);
  if (locale === "zh" || locale === "en") {
    return locale;
  }

  wx.setStorageSync(LOCALE_KEY, DEFAULT_LOCALE);
  return DEFAULT_LOCALE;
}

function setLocale(locale) {
  const nextLocale = locale === "en" ? "en" : "zh";
  wx.setStorageSync(LOCALE_KEY, nextLocale);
  return nextLocale;
}

function toggleLocale(currentLocale) {
  return setLocale(currentLocale === "zh" ? "en" : "zh");
}

function t(scope, locale) {
  const currentLocale = locale || getLocale();
  return messages[scope][currentLocale];
}

function common(locale) {
  return messages.common[locale || getLocale()];
}

function localizeByMap(map, key, locale) {
  const currentLocale = locale || getLocale();
  return map[key]?.[currentLocale] || key || "";
}

function formatGoal(goal, locale) {
  return localizeByMap(goalMap, goal, locale);
}

function formatSessionOrder(sessionOrder, locale) {
  return localizeByMap(sessionOrderMap, sessionOrder, locale);
}

function formatExerciseName(name, locale) {
  return localizeByMap(exerciseNameMap, name, locale);
}

function formatSubstitutionReason(reason, locale) {
  return localizeByMap(substitutionReasonMap, reason, locale);
}

function formatProgressionAction(action, locale) {
  return localizeByMap(progressionActionMap, action, locale);
}

function formatEquipmentType(type, locale) {
  return localizeByMap(equipmentTypeMap, type, locale);
}

module.exports = {
  getLocale,
  setLocale,
  toggleLocale,
  t,
  common,
  formatEquipmentType,
  formatExerciseName,
  formatGoal,
  formatProgressionAction,
  formatSessionOrder,
  formatSubstitutionReason
};
