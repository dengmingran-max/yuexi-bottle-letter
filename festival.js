const D = window.FESTIVAL_DATA || { games: [], prizes: [] };
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const el = (tag, cls, html) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (html != null) node.innerHTML = html;
  return node;
};

const PRIZE_ICONS = {
  plush: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="6"/><circle cx="7" cy="6" r="2.4"/><circle cx="17" cy="6" r="2.4"/><path d="M9.5 12.5h.01M14.5 12.5h.01M10.5 15.5q1.5 1 3 0"/></svg>',
  card: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M6 10h7M6 13.5h10"/></svg>',
  coupon: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 12h8M3 10v4M21 10v4"/></svg>',
};

const WALL_ART = {
  moon: '<svg viewBox="0 0 200 76" aria-hidden="true"><circle cx="140" cy="30" r="15" fill="#ffe9b0"/><circle cx="133" cy="27" r="13" fill="#2c5b74"/><path d="M0 58q50-12 100 0t100 0v18H0z" fill="#123448"/></svg>',
  wave: '<svg viewBox="0 0 200 76" aria-hidden="true"><g fill="none" stroke="#9fd0c2" stroke-opacity=".65" stroke-width="2.4"><path d="M-10 34q26-11 52 0t52 0 52 0 52 0M-10 50q32-12 64 0t64 0 64 0"/></g><circle cx="160" cy="22" r="10" fill="#ffe9b0"/></svg>',
  bottle: '<svg viewBox="0 0 200 76" aria-hidden="true"><path d="M-10 52q30-10 60 0t60 0 60 0" fill="none" stroke="#9fd0c2" stroke-opacity=".55" stroke-width="2"/><rect x="92" y="22" width="16" height="30" rx="6" fill="#f2efcf"/><rect x="97" y="16" width="6" height="8" rx="2" fill="#e8c379"/></svg>',
  star: '<svg viewBox="0 0 200 76" aria-hidden="true"><path d="M46 34l4 9 10 1-8 6 2 10-8-5-8 5 2-10-8-6 10-1zM150 20l2.6 6 6.6 1-5 4 1.4 6.6-5.6-3.2-5.6 3.2L146 31l-5-4 6.6-1z" fill="#ffe9b0"/></svg>',
  cloud: '<svg viewBox="0 0 200 76" aria-hidden="true"><path d="M20 50c4-14 18-20 32-16 8-18 36-15 40 4 14-2 24 8 24 18H34c-9 0-15-2-14-6z" fill="#dfe9ea" opacity=".55"/><circle cx="160" cy="22" r="9" fill="#ffe9b0"/></svg>',
  heart: '<svg viewBox="0 0 200 76" aria-hidden="true"><path d="M100 56l-24-22a12 12 0 0 1 24-10 12 12 0 0 1 24 10z" fill="#e07a63"/><path d="M40 66q40-12 120-4" fill="none" stroke="#9fd0c2" stroke-width="2"/></svg>',
};

let toastTimer = 0;
function notify(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2400);
}

function myCoversTile() {
  const tile = el('div', 'tile tile--covers');
  tile.innerHTML = '<p class="tile__kicker">瓶册</p><h3>已捞起的红包封面</h3><p class="covers__loading" data-covers-body>正在读取本设备的领取记录…</p>';
  const body = $('[data-covers-body]', tile);
  if (!window.XD_API) {
    body.textContent = '领取接口暂时不可用。';
    return tile;
  }
  window.XD_API.claims().then((result) => {
    const claims = result && result.ok ? result.claims || [] : null;
    if (!claims) {
      body.textContent = '领取记录暂时无法读取，请稍后重试。';
      return;
    }
    if (!claims.length) {
      body.textContent = '这里会显示你捞到的封面。完成打捞后，游戏也会出现在纪念卡选择列表中。';
      return;
    }
    const list = document.createElement('div');
    list.className = 'covers__list';
    list.dataset.coversBody = '';
    claims.forEach((claim) => {
      const row = el('div', 'cover-row');
      const game = el('span', 'cover-row__game');
      game.textContent = claim.title;
      const code = document.createElement('code');
      code.className = 'cover-row__code';
      code.textContent = claim.code_value;
      row.append(game, code);
      if (claim.code_status === 'redeemed') {
        row.appendChild(el('span', 'cover-row__state', '已兑换'));
      } else {
        const button = el('button', 'cover-row__btn', '兑换');
        button.type = 'button';
        button.dataset.redeem = claim.code_value;
        button.addEventListener('click', () => {
      button.disabled = true;
      button.textContent = '兑换中';
      window.XD_API.redeem(button.dataset.redeem).then((redeemed) => {
        if (redeemed && redeemed.ok) {
          button.replaceWith(el('span', 'cover-row__state', '已兑换'));
          notify('《' + redeemed.game + '》的封面已兑换');
        } else {
          button.disabled = false;
          button.textContent = '兑换';
          notify((redeemed && redeemed.message) || '兑换没有成功，请再试一次');
        }
      }).catch(() => {
        button.disabled = false;
        button.textContent = '兑换';
        notify('兑换没有成功，请再试一次');
      });
        });
        row.appendChild(button);
      }
      list.appendChild(row);
    });
    const foot = el('p', 'covers__foot', '已收藏 ' + claims.length + ' 款游戏');
    body.replaceWith(list);
    list.after(foot);
  }).catch(() => { body.textContent = '领取记录暂时无法读取，请稍后重试。'; });
  return tile;
}

function renderPrizes() {
  const flow = $('#prize-flow');
  flow.replaceChildren();
  const head = el('div', 'tile tile--title');
  head.innerHTML = '<p class="tile__kicker">海上足迹</p><h2>留下的纪念与祝福</h2><p>活动中可能遇见游戏周边、签名卡与游戏红包封面。</p>';
  flow.append(head, myCoversTile());
  D.prizes.forEach((prize) => {
    const tile = el('div', 'tile prize-tile');
    tile.innerHTML = '<span class="prize__art" aria-hidden="true">' + (PRIZE_ICONS[prize.kind] || PRIZE_ICONS.card) + '</span><div><b class="prize__name">' + prize.title + '</b><span class="prize__note">' + prize.note + '</span></div>';
    flow.appendChild(tile);
  });
}

function renderWall() {
  const flow = $('#wall-flow');
  flow.replaceChildren();
  const head = el('div', 'tile tile--title');
  head.innerHTML = '<p class="tile__kicker">作品航迹</p><h2>一程一程，留下作品</h2><p>纪念墙先展示四款作品示例；其他游戏与新年视频，会在捞起的漂流瓶里遇见。</p>';
  flow.appendChild(head);
  D.games.slice(0, 4).forEach((game) => {
    const tile = el('article', 'wall');
    tile.innerHTML = '<div class="wall__art" aria-hidden="true">' + (WALL_ART[game.art] || WALL_ART.wave) + '</div>' +
      '<p class="wall__name">' + game.title + '</p>' +
      '<p class="wall__genre">作品示例</p>';
    flow.appendChild(tile);
  });
}

function refreshCoversTile() {
  const current = $('.tile--covers');
  if (current) current.replaceWith(myCoversTile());
}

function init() {
  renderWall();
  renderPrizes();
  const frame = $('.fishing-frame');
  window.addEventListener('message', (event) => {
    if (event.source === frame.contentWindow && event.data && event.data.type === 'xd-claim-updated') refreshCoversTile();
  });
}

init();
