const { baseUrl } = require("./config");
const { isLocalMode } = require("./local-mode");
const { localRequest } = require("./local-store");

function request(options) {
  if (isLocalMode()) return localRequest(options);

  const token = wx.getStorageSync("token") || "";

  return new Promise((resolve, reject) => {
    wx.request({
      url: `${baseUrl}${options.url}`,
      method: options.method || "GET",
      data: options.data,
      header: {
        "content-type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.header || {})
      },
      success(res) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
          return;
        }

        reject(res);
      },
      fail(err) {
        reject(err);
      }
    });
  });
}

module.exports = {
  request
};
