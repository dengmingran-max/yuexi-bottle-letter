/**
 * XD 春节活动 · 激活码接口客户端
 * 后端：Cloudflare Worker + D1（见 worker/ 目录）
 * 身份：当前用本地生成的设备号作为占位 user_id，正式上线换成 TapTap / Steam OpenID
 */
(function () {
  var API_BASE = 'https://xd-activation.dengmingran.workers.dev';

  function readUserId() {
    try {
      var key = 'xd_activity_uid';
      var stored = window.localStorage.getItem(key);
      if (stored && /^[\-_a-zA-Z0-9]{6,64}$/.test(stored)) return stored;
      var fresh = 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      window.localStorage.setItem(key, fresh);
      return fresh;
    } catch (error) {
      return 'u' + Date.now().toString(36);
    }
  }

  function request(path, options) {
    var settings = options || {};
    return fetch(API_BASE + path, {
      method: settings.method || 'GET',
      headers: {
        'content-type': 'application/json',
        'x-user-id': readUserId(),
      },
      body: settings.body ? JSON.stringify(settings.body) : undefined,
    }).then(function (response) {
      return response.json().catch(function () {
        return { ok: false, error: 'bad_response' };
      });
    });
  }

  window.XD_API = {
    base: API_BASE,
    userId: readUserId,
    openBottle: function () {
      return request('/api/bottle/open', { method: 'POST', body: {} });
    },
    claims: function () {
      return request('/api/claims');
    },
    redeem: function (code) {
      return request('/api/redeem', { method: 'POST', body: { code: code } });
    },
  };
})();
