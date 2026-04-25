const { request } = require("./request");

async function login() {
  const loginRes = await wxLogin();
  const result = await request({
    url: "/api/auth/wechat-login",
    method: "POST",
    data: {
      code: loginRes.code
    }
  });

  if (result && result.data && result.data.token) {
    wx.setStorageSync("token", result.data.token);
    wx.setStorageSync("userId", result.data.user_id);
  }

  return result;
}

function wxLogin() {
  return new Promise((resolve, reject) => {
    wx.login({
      success: resolve,
      fail: reject
    });
  });
}

module.exports = {
  login
};
