const ENTER_STORAGE_KEY = "__page_transition_direction__";

function queuePageTransition(direction = "forward") {
  wx.setStorageSync(ENTER_STORAGE_KEY, direction === "backward" ? "backward" : "forward");
}

function playPageEnter(page) {
  const direction = wx.getStorageSync(ENTER_STORAGE_KEY);
  wx.removeStorageSync(ENTER_STORAGE_KEY);
  if (!direction) return;
  const className = direction === "backward" ? "page-enter-backward" : "page-enter-forward";
  triggerClass(page, "pageTransitionClass", className, "__pageTransitionTimer");
}

function playContentSwap(page, key = "contentTransitionClass", direction = "forward") {
  const className = direction === "backward" ? "content-swap-backward" : "content-swap-forward";
  triggerClass(page, key, className, `__${key}Timer`);
}

function triggerClass(page, dataKey, className, timerKey) {
  if (!page || typeof page.setData !== "function") {
    return;
  }

  if (page[timerKey]) {
    clearTimeout(page[timerKey]);
    page[timerKey] = null;
  }

  page.setData({ [dataKey]: "" });
  page[timerKey] = setTimeout(() => {
    page.setData({ [dataKey]: className });
    page[timerKey] = setTimeout(() => {
      page.setData({ [dataKey]: "" });
      page[timerKey] = null;
    }, 320);
  }, 16);
}

function hideAndNavigate(page, url) {
  page.setData({ _hidden: true }, () => {
    wx.navigateTo({ url });
  });
}

function hideAndSwitchTab(page, url) {
  page.setData({ _hidden: true }, () => {
    wx.switchTab({ url });
  });
}

module.exports = {
  hideAndNavigate,
  hideAndSwitchTab,
  playContentSwap,
  playPageEnter,
  queuePageTransition
};
