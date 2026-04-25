const MODE_KEY = "appMode";

function getMode() {
  return wx.getStorageSync(MODE_KEY) || "normal";
}

function setMode(mode) {
  const next = mode === "local" ? "local" : "normal";
  wx.setStorageSync(MODE_KEY, next);
  return next;
}

function isLocalMode() {
  return getMode() === "local";
}

module.exports = { getMode, setMode, isLocalMode };
