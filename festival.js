const D = window.FESTIVAL_DATA || { games: [], prizes: [], seeds: [] };

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const el = (tag, cls, html) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (html != null) node.innerHTML = html;
  return node;
};

const PRIZE_ICONS = {
  sticker: '<svg viewBox="0 0 24 24"><path d="M12 3l2.2 4.8 5.3.6-3.9 3.6 1 5.2L12 14.6 7.4 17.2l1-5.2L4.5 8.4l5.3-.6z"/></svg>',
  plush: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="6"/><circle cx="7" cy="6" r="2.4"/><circle cx="17" cy="6" r="2.4"/><path d="M9.5 12.5h.01M14.5 12.5h.01M10.5 15.5q1.5 1 3 0"/></svg>',
  card: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M6 10h7M6 13.5h10M16 15.5l1.6 1.6 3-3"/></svg>',
  bundle: '<svg viewBox="0 0 24 24"><rect x="3" y="9" width="18" height="11" rx="2"/><path d="M2 9h20M12 9v11M12 9S9.5 4 7.5 6 12 9 12 9z"/></svg>',
  coupon: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 12h8M3 10v4M21 10v4"/></svg>',
  bottle: '<svg viewBox="0 0 24 24"><path d="M10 3h4v4l2 3v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V10l2-3z"/><path d="M9 7h6"/></svg>',
};

const WALL_ART = {
  moon: '<svg viewBox="0 0 200 76" preserveAspectRatio="xMidYMid meet"><rect width="200" height="76" fill="none"/><circle cx="140" cy="30" r="15" fill="#ffe9b0"/><circle cx="133" cy="27" r="13" fill="#2c5b74"/><path d="M0 58q50-12 100 0t100 0v18H0z" fill="#123448" opacity=".8"/><g fill="#fff0bc" opacity=".7"><circle cx="34" cy="20" r="1.4"/><circle cx="66" cy="34" r="1.2"/><circle cx="98" cy="16" r="1.3"/></g></svg>',
  wave: '<svg viewBox="0 0 200 76" preserveAspectRatio="xMidYMid meet"><g fill="none" stroke="#9fd0c2" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"><path d="M-10 34q26-11 52 0t52 0 52 0 52 0"/><path d="M-10 50q32-12 64 0t64 0 64 0"/><path d="M-10 64q38-12 76 0t76 0 48 0"/></g><circle cx="160" cy="22" r="10" fill="#ffe9b0" opacity=".8"/></svg>',
  bottle: '<svg viewBox="0 0 200 76" preserveAspectRatio="xMidYMid meet"><g fill="none" stroke="#9fd0c2" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"><path d="M-10 52q30-10 60 0t60 0 60 0"/><path d="M-10 66q40-10 80 0t80 0"/></g><rect x="92" y="22" width="16" height="30" rx="6" fill="#f2efcf" stroke="#d6ecdc"/><rect x="97" y="16" width="6" height="8" rx="2" fill="#e8c379"/></svg>',
  star: '<svg viewBox="0 0 200 76" preserveAspectRatio="xMidYMid meet"><g fill="#ffe9b0"><path d="M46 34l4 9 10 1-8 6 2 10-8-5-8 5 2-10-8-6 10-1z"/><path d="M150 20l2.6 6 6.6 1-5 4 1.4 6.6-5.6-3.2-5.6 3.2L146 31l-5-4 6.6-1z" opacity=".8"/></g><g fill="#fff0bc" opacity=".55"><circle cx="90" cy="24" r="1.6"/><circle cx="120" cy="44" r="1.4"/><circle cx="30" cy="46" r="1.3"/></g></svg>',
  cloud: '<svg viewBox="0 0 200 76" preserveAspectRatio="xMidYMid meet"><g fill="#dfe9ea" opacity=".45"><path d="M20 50c4-14 18-20 32-16 8-18 36-15 40 4 14-2 24 8 24 18H34c-9 0-15-2-14-6z"/><path d="M120 58c3-11 14-16 25-13 6-14 28-12 31 3 11-1 19 6 19 14h-62c-7 0-14-2-13-4z"/></g><circle cx="160" cy="22" r="9" fill="#ffe9b0" opacity=".7"/></svg>',
  heart: '<svg viewBox="0 0 200 76" preserveAspectRatio="xMidYMid meet"><path d="M100 56l-24-22a12 12 0 0 1 24-10 12 12 0 0 1 24 10z" fill="#e07a63" opacity=".85"/><path d="M40 66q40-12 120-4" fill="none" stroke="#9fd0c2" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/></svg>',
};

let toastTimer = 0;
function notify(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2200);
}

/* ---------- 奖池 ---------- */
function renderPrizes() {
  const flow = $('#prize-flow');
  flow.innerHTML = '';
  const head = el('div', 'tile tile--title');
  head.innerHTML = '<p class="tile__kicker">Prize Pool</p><h2>这一池奖品</h2><p>常规奖品之外，还有几款大家熟悉的游戏周边——数量不多，先到先得。</p>';
  flow.appendChild(head);

  D.prizes.forEach((prize) => {
    const tile = el('div', 'tile' + (prize.rarity === 'rare' || prize.rarity === 'legendary' ? ' prize--rare' : ''));
    tile.innerHTML =
      '<div class="prize">' +
        '<span class="prize__art" aria-hidden="true">' + (PRIZE_ICONS[prize.kind] || PRIZE_ICONS.bundle) + '</span>' +
        '<span>' +
          '<b class="prize__name">' + prize.title + '</b>' +
          '<span class="prize__note">' + prize.note + '</span>' +
          '<span class="prize__tag">' + (prize.rarity === 'legendary' ? '周年限定' : prize.rarity === 'rare' ? '少量' : '常规') + '</span>' +
        '</span>' +
      '</div>';
    flow.appendChild(tile);
  });
}

/* ---------- 纪念墙 ---------- */
function renderWall() {
  const flow = $('#wall-flow');
  flow.innerHTML = '';
  const head = el('div', 'tile tile--title');
  head.innerHTML = '<p class="tile__kicker">Timeline</p><h2>墙上挂着的那些年</h2><p>按发行年份排开，木框是往年的作品，2026 的周年场用金框单独陈列。</p>';
  flow.appendChild(head);

  D.games.slice().sort((a, b) => a.year - b.year).forEach((game) => {
    const gold = game.anniversary === true || game.year === 2026;
    const tile = el('div', 'wall' + (gold ? ' wall--gold' : ''));
    tile.innerHTML =
      '<span class="wall__nail" aria-hidden="true"></span>' +
      (gold ? '<span class="wall__seal" aria-hidden="true">✦</span>' : '') +
      '<div class="wall__year"><b>' + game.year + '</b>' + (gold ? '<span class="wall__badge">周年场</span>' : '') + '</div>' +
      '<div class="wall__art" aria-hidden="true">' + (WALL_ART[game.art] || WALL_ART.star) + '</div>' +
      '<p class="wall__name">' + game.title + '</p>' +
      '<p class="wall__genre">' + game.genre + '</p>' +
      '<p class="wall__tag">' + game.tagline + '</p>';
    flow.appendChild(tile);
  });
}

/* ---------- 短片 ---------- */
const FILM_SCENE =
  '<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">' +
  '<defs><linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#13294a"/><stop offset=".55" stop-color="#2d5875"/><stop offset="1" stop-color="#6b9a95"/></linearGradient>' +
  '<radialGradient id="fglow"><stop stop-color="#fff3c6" stop-opacity=".55"/><stop offset="1" stop-color="#fff3c6" stop-opacity="0"/></radialGradient></defs>' +
  '<rect width="320" height="200" fill="url(#fsky)"/>' +
  '<circle cx="228" cy="56" r="46" fill="url(#fglow)"/><circle cx="228" cy="56" r="15" fill="#fff1c5"/>' +
  '<g fill="#fff0bc"><circle cx="42" cy="38" r="1.5"/><circle cx="96" cy="26" r="1.2"/><circle cx="150" cy="48" r="1.6"/><circle cx="288" cy="30" r="1.3"/></g>' +
  '<path d="M0 104q80-16 160 0t160 0v96H0z" fill="#17485a"/>' +
  '<g fill="none" stroke="#9fd0c2" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"><path d="M-10 128q40-10 80 0t80 0 80 0"/><path d="M-10 152q50-12 100 0t100 0 60 0"/><path d="M-10 176q60-12 120 0t120 0"/></g>' +
  '<g class="film-bottle" transform="translate(160 150)"><rect x="-7" y="-14" width="14" height="24" rx="5" fill="#f2efcf" stroke="#cfe6d6"/><rect x="-3" y="-18" width="6" height="6" rx="2" fill="#e8c379"/></g>' +
  '</svg>';

function renderFilm() {
  const tile = $('#film-tile');
  tile.innerHTML =
    '<button class="video-tile__frame" type="button" id="film-open" aria-label="播放 XD 独立游戏漂流瓶短片">' +
      '<span class="video-tile__art">' + FILM_SCENE + '</span>' +
      '<span class="video-tile__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg></span>' +
    '</button>' +
    '<div class="video-tile__body">' +
      '<p class="tile__kicker">Bottle Film</p>' +
      '<h3>《月汐瓶信》短片：把这一年抛进海里</h3>' +
      '<p>三分半钟，看完就能拿到周年红包封面与激活码，片尾会自己弹出来。</p>' +
    '</div>';
  $('#film-open').addEventListener('click', openPlayer);
}

function fakeQr(seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) % 99991;
  const cells = 21;
  const size = 100;
  const cell = size / cells;
  let rects = '';
  for (let y = 0; y < cells; y += 1) {
    for (let x = 0; x < cells; x += 1) {
      h = (h * 1103515245 + 12345) % 2147483648;
      const finder =
        (x < 7 && y < 7) || (x > cells - 8 && y < 7) || (x < 7 && y > cells - 8);
      if (finder || h % 100 < 46) {
        rects += '<rect x="' + (x * cell).toFixed(1) + '" y="' + (y * cell).toFixed(1) + '" width="' + cell.toFixed(1) + '" height="' + cell.toFixed(1) + '" fill="#101820"/>';
      }
    }
  }
  return '<svg viewBox="0 0 100 100" width="100%" height="100%">' + rects + '</svg>';
}

function openPlayer() {
  const player = $('#player');
  $('#player-stage').innerHTML = FILM_SCENE;
  $('#player-caption').textContent = '短片播放中……（此处为视频位，正式视频文件就位后替换）';
  $('#player-reward').hidden = true;
  player.hidden = false;
  window.setTimeout(() => {
    if (player.hidden) return;
    $('#player-caption').textContent = '片尾红包：扫码或输入激活码，领取 2026 周年头像框与红盖封面。';
    $('#player-reward').hidden = false;
    $('#player-qr').innerHTML = fakeQr('XD-2026-8842');
  }, 3200);
}

/* ---------- 纪念卡 ---------- */
const state = {
  card: { name: '', game: '', wish: '', code: 'XD-2026-' + String(Math.floor(1000 + Math.random() * 8999)) },
  pins: [],
};

function cardCode() {
  return 'XD-2026-' + String(Math.abs(hash(String(state.card.name + state.card.game))) % 9000 + 1000);
}
function hash(text) {
  let h = 0;
  for (let i = 0; i < text.length; i += 1) h = (h * 31 + text.charCodeAt(i)) | 0;
  return h;
}

function renderCard() {
  $('#memcard-game').textContent = state.card.game || '还没选游戏';
  $('#memcard-name').textContent = state.card.name ? state.card.name + ' 的纪念卡' : '还没有填名字';
  $('#memcard-wish').textContent = state.card.wish || '还没有写想说的话';
  $('#memcard-code').textContent = '编号 ' + state.card.code;
}

function fillGameOptions() {
  const select = $('#card-game');
  select.innerHTML = '<option value="">— 选一款 —</option>';
  D.games.forEach((game) => {
    const option = document.createElement('option');
    option.value = game.title;
    option.textContent = game.year + ' · ' + game.title;
    select.appendChild(option);
  });
}

function downloadCard() {
  const canvas = document.createElement('canvas');
  canvas.width = 750;
  canvas.height = 1000;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 1000);
  grad.addColorStop(0, '#fdf8e8');
  grad.addColorStop(1, '#efe3c4');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 750, 1000);
  ctx.strokeStyle = '#b07f3f';
  ctx.lineWidth = 16;
  ctx.strokeRect(26, 26, 698, 948);
  ctx.fillStyle = '#7a4f26';
  ctx.font = '600 30px "Microsoft YaHei", sans-serif';
  ctx.fillText('XD 独立游戏 · 纪念卡', 62, 110);
  ctx.fillStyle = '#3a3323';
  ctx.font = '700 62px "Microsoft YaHei", sans-serif';
  ctx.fillText(state.card.game || '还没选游戏', 62, 260);
  ctx.fillStyle = '#6b5f47';
  ctx.font = '400 34px "Microsoft YaHei", sans-serif';
  ctx.fillText((state.card.name || '还没有填名字') + ' 的纪念卡', 62, 330);
  ctx.fillStyle = '#4b4436';
  ctx.font = '400 36px "Microsoft YaHei", sans-serif';
  const words = (state.card.wish || '还没有写想说的话').slice(0, 40);
  words.split('').forEach((ch, i) => {
    if (i > 0 && i % 16 === 0) return;
    ctx.fillText(ch, 62 + (i % 16) * 40, 450 + Math.floor(i / 16) * 54);
  });
  ctx.strokeStyle = 'rgba(90,70,40,.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(62, 830);
  ctx.lineTo(688, 830);
  ctx.stroke();
  ctx.fillStyle = '#7d7156';
  ctx.font = '400 28px "Microsoft YaHei", sans-serif';
  ctx.fillText('编号 ' + state.card.code, 62, 890);
  ctx.beginPath();
  ctx.arc(640, 886, 52, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(160,110,50,.5)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#a9752f';
  ctx.font = '400 34px "Microsoft YaHei", sans-serif';
  ctx.fillText('✦', 624, 900);
  const link = document.createElement('a');
  link.download = 'xd-memcard-' + state.card.code + '.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
  notify('纪念卡已保存为图片');
}

/* ---------- 玩家地图 ---------- */
function mapSvg() {
  return (
    '<svg viewBox="0 0 720 430" role="img" aria-label="玩家地图">' +
    '<defs>' +
    '<radialGradient id="mglow"><stop stop-color="#ffe9b0" stop-opacity=".22"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></radialGradient>' +
    '<pattern id="mgrid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0v40" fill="none" stroke="rgba(168,219,202,.13)" stroke-width="1"/></pattern>' +
    '</defs>' +
    '<rect width="720" height="430" fill="#0e3046"/>' +
    '<rect width="720" height="430" fill="url(#mgrid)"/>' +
    '<ellipse cx="520" cy="120" rx="190" ry="150" fill="url(#mglow)"/>' +
    '<path d="M120 92q40-30 86-8 30-26 74-6 34 16 26 46-8 30-44 34-16 26-58 18-42-8-52-34-22-14-32-50z" fill="#2b5566"/>' +
    '<path d="M150 108q34-20 62-4 26-14 52 2 18 12 8 28-12 18-36 16-12 16-40 10-28-6-34-22-12-12-12-30z" fill="#3a6d78"/>' +
    '<path d="M186 150q10-26 30-30 22-4 30 18 6 22-12 34-20 12-34-4-12-8-14-18z" fill="#2f5d69"/>' +
    '<g fill="#5c8d8e" opacity=".85"><path d="M214 96l7-18 8 18zM268 88l6-16 7 16zM300 104l7-15 7 15z"/><rect x="228" y="110" width="12" height="16" rx="2"/><rect x="274" y="104" width="13" height="17" rx="2"/></g>' +
    '<g fill="none" stroke="rgba(242,213,133,.34)" stroke-width="1.6" stroke-dasharray="6 8">' +
    '<path d="M60 330q140-70 250-42t250-96"/><path d="M40 386q180-30 300 8t300-40"/>' +
    '</g>' +
    '<g transform="translate(636 330)" opacity=".7"><circle r="30" fill="none" stroke="rgba(242,213,133,.5)"/><path d="M0-22l7 22-7-4-7 4z" fill="#f2d585"/><path d="M0 22l-7-22 7 4 7-4z" fill="rgba(242,213,133,.45)"/></g>' +
    '<text x="24" y="404" fill="rgba(198,214,196,.5)" font-size="13">月汐海图 · 玩家抛瓶记录</text>' +
    '<g id="map-pins"></g>' +
    '</svg>'
  );
}

function renderMap() {
  $('#map-stage').innerHTML = mapSvg();
  const layer = $('#map-pins');
  layer.innerHTML = '';
  state.pins.forEach((pin) => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'pin');
    g.setAttribute('transform', 'translate(' + pin.x * 7.2 + ' ' + pin.y * 4.3 + ')');
    g.setAttribute('role', 'button');
    g.setAttribute('tabindex', '0');
    g.setAttribute('aria-label', pin.name + ' 的漂流瓶');
    g.innerHTML =
      '<circle r="14" fill="rgba(255,233,176,.16)"/>' +
      '<circle r="6" fill="' + (pin.anniversary ? '#a8dbca' : '#f2d585') + '" stroke="#0b1c2b" stroke-width="1.5"/>';
    const open = () => openBottle(pin.id);
    g.addEventListener('click', open);
    g.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        open();
      }
    });
    layer.appendChild(g);
  });
  $('#map-count').textContent = '海上共有 ' + state.pins.length + ' 只瓶子';
}

let openPinId = null;
function openBottle(id) {
  const pin = state.pins.find((item) => item.id === id);
  if (!pin) return;
  openPinId = id;
  $('#bottle-msg').textContent = pin.message;
  $('#bottle-from').textContent = pin.name + ' 抛出的瓶子';
  $('#bottle-card-game').textContent = pin.game;
  $('#bottle-card-name').textContent = '纪念卡 · ' + pin.code;
  $('#bottle-modal').hidden = false;
}

function exchangeCard() {
  const pin = state.pins.find((item) => item.id === openPinId);
  if (!pin) return;
  const mine = { game: state.card.game, wish: state.card.wish };
  state.card.game = pin.game;
  state.card.wish = pin.message;
  pin.game = mine.game || pin.game;
  pin.message = mine.wish || pin.message;
  pin.name = state.card.name || pin.name;
  pin.code = state.card.code;
  renderCard();
  renderMap();
  $('#bottle-modal').hidden = true;
  notify('交换完成 · 你的纪念卡已随这只瓶子出海');
}

function throwOwnBottle() {
  if (!state.card.name) {
    notify('先在上方写好名字，再抛瓶子');
    document.querySelector('#card').scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  const pin = {
    id: 'me-' + Date.now(),
    name: state.card.name,
    game: state.card.game,
    message: state.card.wish || '这只瓶子里装着一张纪念卡',
    code: state.card.code,
    anniversary: true,
    x: 26 + Math.random() * 48,
    y: 18 + Math.random() * 52,
  };
  state.pins.push(pin);
  renderMap();
  document.querySelector('#map').scrollIntoView({ behavior: 'smooth', block: 'center' });
  window.setTimeout(() => openBottle(pin.id), 700);
  notify('你的漂流瓶已经出海');
}

/* ---------- 初始化 ---------- */
function renderHeroStats() {
  const stats = $('#hero-stats');
  const years = D.games.map((game) => game.year);
  const oldest = years.length ? Math.min.apply(null, years) : 2020;
  stats.innerHTML =
    '<div><b>' + D.games.length + '</b><span>款独立游戏</span></div>' +
    '<div><b>' + (new Date().getFullYear() - oldest + 1) + '</b><span>年发行历程</span></div>' +
    '<div><b>' + D.prizes.length + '</b><span>件奖品</span></div>' +
    '<div><b>' + D.seeds.length + '</b><span>只瓶子待捞</span></div>';
}

function init() {
  renderHeroStats();
  renderPrizes();
  renderWall();
  renderFilm();
  fillGameOptions();
  renderCard();

  state.pins = (D.seeds || []).map((seed) => ({
    id: seed.id,
    name: seed.name,
    game: seed.game,
    message: seed.message,
    code: 'XD-2026-' + String(Math.abs(hash(seed.id)) % 9000 + 1000),
    anniversary: seed.anniversary === true,
    x: seed.x,
    y: seed.y,
  }));
  renderMap();

  $('#card-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    state.card.name = String(form.get('name') || '').trim();
    state.card.game = String(form.get('game') || '').trim();
    state.card.wish = String(form.get('wish') || '').trim();
    state.card.code = cardCode();
    renderCard();
    notify('纪念卡已生成 · 编号 ' + state.card.code);
  });

  $('#card-download').addEventListener('click', downloadCard);
  $('#bottle-close').addEventListener('click', () => { $('#bottle-modal').hidden = true; });
  $('#bottle-exchange').addEventListener('click', exchangeCard);
  $('#player-close').addEventListener('click', () => { $('#player').hidden = true; });
  $('#player').addEventListener('click', (event) => { if (event.target.id === 'player') $('#player').hidden = true; });
  $('#bottle-modal').addEventListener('click', (event) => { if (event.target.id === 'bottle-modal') $('#bottle-modal').hidden = true; });

  const throwBtn = el('button', 'fx-btn fx-btn--gold', '把我的纪念卡抛进海里');
  throwBtn.type = 'button';
  throwBtn.addEventListener('click', throwOwnBottle);
  $('.map-wrap').appendChild(throwBtn);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      $('#bottle-modal').hidden = true;
      $('#player').hidden = true;
    }
  });
}

init();
