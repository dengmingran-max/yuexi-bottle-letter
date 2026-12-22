const shell = document.querySelector('.game-shell');
const castButton = document.querySelector('[data-action]');
const actionLabel = document.querySelector('[data-action-label]');
const actionHint = document.querySelector('[data-action-hint]');
const statusLine = document.querySelector('[data-status]');
const meterFill = document.querySelector('[data-tide-fill]');
const meterText = document.querySelector('[data-tide-text]');
const reward = document.querySelector('[data-reward]');
const rewardBackdrop = document.querySelector('[data-reward-backdrop]');
const sidePanel = document.querySelector('[data-side-panel]');
const toast = document.querySelector('[data-toast]');
const pauseControl = document.querySelector('[data-pause-toggle]');
const searchButton = document.querySelector('[data-action-search]');
const searchRing = document.querySelector('.search-ring');
const messageBoard = document.querySelector('#message-board');
const boardGame = document.querySelector('.message-board__game');
const boardText = document.querySelector('.message-board__text');
const compose = document.querySelector('[data-compose]');
const composeName = document.querySelector('[data-compose-name]');
const composeGame = document.querySelector('[data-compose-game]');
const composeInput = document.querySelector('[data-compose-input]');
const composeCount = document.querySelector('[data-compose-count]');
const messageCount = document.querySelector('[data-message-count]');
const composeHelp = document.querySelector('[data-compose-help]');
const composePreviewGame = document.querySelector('[data-preview-game]');
const composePreviewName = document.querySelector('[data-preview-name]');
const composePreviewWish = document.querySelector('[data-preview-wish]');
const composeDownload = document.querySelector('[data-compose-download]');
const composeSend = document.querySelector('[data-compose-send]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const letters = [
  { title: '一封来自月光海的信', note: '“今晚的月亮，也落在你的海面了吗？”' },
  { title: '一张雾岛的明信片', note: '“风把我的纸船，送到了很远的地方。”' },
  { title: '一枚星星邮戳', note: '“如果你抬头，我们就在同一片夜空下。”' },
  { title: '一张潮汐藏宝图', note: '“沿着月光往前划，那里有新的故事。”' },
];

let phase = 'idle';
let timers = [];
let chargeFrame = 0;
let chargeStarted = 0;
let received = 0;
let pearls = 3;
let letterIndex = 0;
let chargePower = 0;
let toastTimer = 0;
let searchIndex = 0;
let messagesSent = 0;

const searchSpots = [
  { dx: 0, dy: 0 },
  { dx: -68, dy: 44 },
  { dx: -34, dy: 92 },
  { dx: 38, dy: 30 },
];
const searchHints = [
  '浪花里有光，往左两尺',
  '光点漂远了一些，在下风口',
  '这回的光更靠近船边',
  '换了个方向，浪里有微光',
];

const stage = [
  ['casting', '渔网扬起，顺着月光撒开'],
  ['sinking', '跟着网影，一起潜入海面'],
  ['catching', '漂流瓶落进网心了'],
  ['magic', '瓶里的星光开始回应'],
  ['pullback', '月光正沿着海路铺开'],
  ['flashing', '月光落满整片海面'],
  ['done', '今晚又收到一封远方来信'],
];

function clearTimers() {
  timers.forEach(window.clearTimeout);
  timers = [];
}

function later(callback, delay) {
  const duration = reducedMotion ? 85 : delay;
  timers.push(window.setTimeout(callback, duration));
}

function setPhase(next, text) {
  phase = next;
  shell.dataset.phase = next;
  if (text) statusLine.textContent = text;
  const locked = next !== 'idle';
  castButton.disabled = locked && next !== 'charging';
  searchButton.disabled = locked;
  pauseControl.disabled = locked;
  document.querySelector('[data-grade-toggle]').disabled = locked;
  document.querySelectorAll('.dock-item').forEach((item) => { item.disabled = locked; });
  if (locked && shell.dataset.paused === 'true') {
    shell.dataset.paused = 'false';
    pauseControl.setAttribute('aria-pressed', 'false');
    pauseControl.setAttribute('aria-label', '暂停海面动效');
  }
  castButton.classList.toggle('is-charging', next === 'charging');

  if (next === 'idle') {
    actionLabel.textContent = '捞一次';
    actionHint.textContent = '按住蓄力 · 松手撒网';
    meterFill.style.width = '0%';
    meterText.textContent = '潮汐蓄力';
  } else if (next === 'charging') {
    actionLabel.textContent = '松手撒网';
    actionHint.textContent = '月光正在聚集';
    meterText.textContent = '蓄力中';
  } else if (next === 'done') {
    actionLabel.textContent = '再捞一次';
    actionHint.textContent = '远处又有一只漂流瓶';
    meterFill.style.width = '100%';
    meterText.textContent = '潮汐满盈';
  } else {
    const labels = {
      casting: ['渔网撒开了', '看准漂流瓶的方向'],
      sinking: ['网影潜入海里', '海水轻轻托住漂流瓶'],
      catching: ['捞到一只漂流瓶', '看，瓶中有光'],
      magic: ['星光正在苏醒', '白色与金色的光交织起来'],
      pullback: ['月光正沿着海路铺开', '远处的海面闪起微光'],
      flashing: ['月光经过海面', '一封信正在靠近'],
    };
    const pair = labels[next] || ['月汐航行中', ''];
    actionLabel.textContent = pair[0];
    actionHint.textContent = pair[1];
    meterText.textContent = next === 'magic' ? '星光回应' : '月潮流动';
    meterFill.style.width = next === 'magic' ? '100%' : '68%';
  }
}

function showReward() {
  const letter = letters[letterIndex % letters.length];
  letterIndex += 1;
  const bonus = chargePower >= .8;
  document.querySelector('[data-reward-title]').textContent = bonus ? '满潮捞到「星屑漂流瓶」' : letter.title;
  document.querySelector('[data-reward-note]').textContent = bonus ? '“你把整片月光，也一起捞了上来。”' : letter.note;
  document.querySelector('[data-reward-points]').textContent = bonus ? '＋2' : '＋1';
  reward.hidden = false;
  rewardBackdrop.hidden = false;
  document.querySelector('[data-collect]').focus({ preventScroll: true });
  issueCoverCode();
}

function issueCoverCode() {
  const cover = document.querySelector('[data-reward-cover]');
  if (!cover || !window.XD_API) {
    if (cover) cover.hidden = true;
    return;
  }
  cover.hidden = true;
  window.XD_API.openBottle()
    .then((result) => {
      if (!result || result.ok !== true || result.status !== 'ok') {
        if (result && result.status === 'collected_all') {
          document.querySelector('[data-reward-note]').textContent = '你已经集齐所有游戏的红包封面了。';
        }
        return;
      }
      document.querySelector('[data-reward-game]').textContent = result.game.title;
      document.querySelector('[data-reward-code]').textContent = result.code.value;
      document.querySelector('[data-reward-video-title]').textContent = '《' + result.game.title + '》新年祝贺';
      cover.hidden = false;
      document.querySelector('[data-reward-note]').textContent = '这只瓶子来自《' + result.game.title + '》，里面有一枚红包封面激活码。';
      if (window.parent !== window) {
        const targetOrigin = window.location.protocol === 'file:' ? '*' : window.location.origin;
        window.parent.postMessage({ type: 'xd-claim-updated' }, targetOrigin);
      }
    })
    .catch(() => {
      cover.hidden = true;
    });
}

function startFishing() {
  if (phase !== 'idle' && phase !== 'charging') return;
  clearTimers();
  reward.hidden = true;
  rewardBackdrop.hidden = true;
  setPhase('casting', stage[0][1]);
  later(() => setPhase('sinking', stage[1][1]), 900);
  later(() => setPhase('catching', stage[2][1]), 1900);
  later(() => setPhase('magic', stage[3][1]), 2600);
  later(() => setPhase('pullback', stage[4][1]), 3780);
  later(() => setPhase('flashing', stage[5][1]), 4730);
  later(() => {
    setPhase('done', stage[6][1]);
    showReward();
  }, 5230);
}

function updateCollection() {
  received += 1;
  const earned = chargePower >= .8 ? 2 : 1;
  pearls += earned;
  document.querySelector('[data-pearls]').textContent = String(pearls).padStart(2, '0');
  document.querySelector('[data-panel-count]').textContent = '已收藏 ' + received + ' 只';
  document.querySelector('[data-panel-copy]').textContent = '你的瓶册里有 ' + received + ' 封远方来信。每一只漂流瓶，都带着不同的星海故事。';
  reward.hidden = true;
  rewardBackdrop.hidden = true;
  setPhase('idle', '漂流瓶已收入瓶册');
  meterFill.style.width = '100%';
  meterText.textContent = '潮汐满盈';
  notify('微光碎片 +' + earned + ' · 瓶册 ' + received + ' / 12');
  chargePower = 0;
}

function beginCharge(event) {
  if (phase !== 'idle') return;
  if (event.button !== undefined && event.button !== 0) return;
  event.preventDefault();
  chargeStarted = performance.now();
  setPhase('charging');
  try { castButton.setPointerCapture(event.pointerId); } catch { /* synthetic pointer */ }
  cancelAnimationFrame(chargeFrame);
  const paintCharge = (now) => {
    if (phase !== 'charging') return;
    const amount = Math.min(100, ((now - chargeStarted) / 1100) * 100);
    meterFill.style.width = amount + '%';
    chargeFrame = requestAnimationFrame(paintCharge);
  };
  chargeFrame = requestAnimationFrame(paintCharge);
}

function releaseCharge() {
  if (phase !== 'charging') return;
  cancelAnimationFrame(chargeFrame);
  const elapsed = performance.now() - chargeStarted;
  const bonus = Math.min(100, Math.round((elapsed / 1000) * 100));
  chargePower = Math.min(1, elapsed / 1100);
  meterFill.style.width = Math.max(42, bonus) + '%';
  startFishing();
}

function cancelCharge() {
  if (phase !== 'charging') return;
  cancelAnimationFrame(chargeFrame);
  setPhase('idle', '再按住渔网，等潮汐聚满');
}

function notify(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2100);
}

function searchAgain() {
  if (phase !== 'idle') return;
  searchIndex = (searchIndex + 1) % searchSpots.length;
  const spot = searchSpots[searchIndex];
  shell.style.setProperty('--dx', spot.dx + 'px');
  shell.style.setProperty('--dy', spot.dy + 'px');
  searchRing.classList.remove('is-searching');
  void searchRing.getBoundingClientRect();
  searchRing.classList.add('is-searching');
  statusLine.textContent = searchHints[searchIndex];
  meterFill.style.width = '58%';
  meterText.textContent = '潮汐渐退';
  notify('又找了一遍 · 漂流瓶换了位置');
}

function openCompose() {
  compose.hidden = false;
  messageCount.textContent = String(messagesSent);
  loadComposeGames();
  updateComposePreview();
  document.querySelectorAll('.dock-item').forEach((item) => {
    const current = item.dataset.panel === 'message';
    item.classList.toggle('is-active', current);
    current ? item.setAttribute('aria-current', 'page') : item.removeAttribute('aria-current');
  });
  composeName.focus({ preventScroll: true });
}

function closeCompose() {
  compose.hidden = true;
  const seaTab = document.querySelector('.dock-item[data-panel="sea"]');
  seaTab.classList.add('is-active');
  seaTab.setAttribute('aria-current', 'page');
  document.querySelectorAll('.dock-item').forEach((item) => {
    if (item.dataset.panel !== 'sea') item.classList.remove('is-active');
  });
}

function loadComposeGames() {
  if (!window.XD_API) {
    composeHelp.textContent = '领取记录暂时不可用，请稍后再试。';
    composeGame.disabled = true;
    updateComposePreview();
    return;
  }
  const selected = composeGame.value;
  composeHelp.textContent = '正在读取已捞到的游戏…';
  composeGame.disabled = true;
  window.XD_API.claims().then((result) => {
    if (!result || result.ok !== true) {
      composeHelp.textContent = '领取记录暂时不可用，请稍后再试。';
      composeGame.disabled = true;
      return;
    }
    const claims = result.claims || [];
    composeGame.replaceChildren();
    const prompt = document.createElement('option');
    prompt.value = '';
    prompt.textContent = claims.length ? '选择一款已捞到的游戏' : '先捞起一只漂流瓶';
    composeGame.appendChild(prompt);
    claims.forEach((claim) => {
      const option = document.createElement('option');
      option.value = claim.title;
      option.textContent = claim.title;
      composeGame.appendChild(option);
    });
    composeGame.disabled = claims.length === 0;
    composeHelp.textContent = claims.length
      ? '从已捞起的 ' + claims.length + ' 款游戏中选择。'
      : '捞到带游戏记录的漂流瓶后，就能把它写进卡片。';
    if (claims.length) composeGame.value = claims.some((claim) => claim.title === selected) ? selected : claims[0].title;
    updateComposePreview();
  }).catch(() => {
    composeHelp.textContent = '领取记录暂时不可用，请稍后再试。';
    composeGame.disabled = true;
  });
}

function updateComposePreview() {
  const name = composeName.value.trim();
  const game = composeGame.value;
  const wish = composeInput.value.trim();
  composeCount.textContent = String(composeInput.value.length);
  composePreviewGame.textContent = game || '等待选择游戏';
  composePreviewName.textContent = name ? name + ' 的纪念卡' : '等待你的名字';
  composePreviewWish.textContent = wish || '等待你的祝福';
  composeDownload.disabled = !(name && game);
  composeSend.disabled = !(name && game && wish);
}

function drawCardLines(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const lines = [];
  let line = '';
  for (const character of String(text || '').replace(/\s+/g, ' ')) {
    if (line && ctx.measureText(line + character).width > maxWidth) {
      lines.push(line);
      line = character;
      if (lines.length >= maxLines) break;
    } else {
      line += character;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  lines.forEach((row, index) => ctx.fillText(row, x, y + index * lineHeight));
}

function createComposeCard() {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1200;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f8f1dc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#a77c43';
  ctx.lineWidth = 7;
  ctx.strokeRect(28, 28, 844, 1144);
  ctx.strokeStyle = 'rgba(122,79,38,.18)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, 804, 1104);
  ctx.fillStyle = '#80603a';
  ctx.font = '600 30px "Microsoft YaHei", sans-serif';
  ctx.fillText('XD 独立游戏 · 留言纪念卡', 80, 118);
  ctx.fillStyle = '#8b7958';
  ctx.font = '400 26px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('2026', 820, 118);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#31484b';
  ctx.font = '700 60px "Microsoft YaHei", sans-serif';
  drawCardLines(ctx, composeGame.value, 80, 300, 740, 76, 2);
  ctx.fillStyle = '#80603a';
  ctx.font = '400 36px "Microsoft YaHei", sans-serif';
  ctx.fillText(composeName.value.trim() + ' 的纪念卡', 80, 445);
  ctx.fillStyle = '#37464a';
  ctx.font = '400 40px "Microsoft YaHei", sans-serif';
  drawCardLines(ctx, composeInput.value.trim(), 80, 570, 740, 70, 4);
  ctx.strokeStyle = 'rgba(90,70,40,.24)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 1030);
  ctx.lineTo(820, 1030);
  ctx.stroke();
  ctx.fillStyle = '#80603a';
  ctx.font = '400 28px "Microsoft YaHei", sans-serif';
  ctx.fillText('月汐瓶信 · 愿祝福漂向远方', 80, 1090);
  ctx.beginPath();
  ctx.arc(770, 1080, 42, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(160,110,50,.5)';
  ctx.stroke();
  ctx.fillStyle = '#a9752f';
  ctx.font = '32px sans-serif';
  ctx.fillText('✦', 758, 1091);
  return canvas;
}

function saveComposeCard() {
  if (composeDownload.disabled) {
    notify('请填写名字并选择已捞到的游戏');
    return;
  }
  const safeTitle = composeGame.value.replace(/[^一-龥a-zA-Z0-9]/g, '-') || 'memory';
  const link = document.createElement('a');
  link.download = 'xd-message-card-' + safeTitle + '.png';
  link.href = createComposeCard().toDataURL('image/png');
  link.click();
  notify('留言纪念卡已保存为图片');
}

function throwBoard() {
  updateComposePreview();
  if (composeSend.disabled) {
    notify('请填写名字、选择游戏并写下一句祝福');
    return;
  }
  boardGame.textContent = composeGame.value.slice(0, 10);
  boardText.textContent = composeInput.value.trim().replace(/\s+/g, ' ').slice(0, 13);
  closeCompose();
  messageBoard.classList.remove('is-thrown');
  void messageBoard.getBoundingClientRect();
  messageBoard.classList.add('is-thrown');
  messagesSent += 1;
  messageCount.textContent = String(messagesSent);
  statusLine.textContent = '你的留言板正漂向远方的海';
  notify('《' + composeGame.value + '》的留言纪念卡已投出');
  window.setTimeout(() => messageBoard.classList.remove('is-thrown'), 2700);
}

function openPanel(name) {
  if (name === 'message') {
    openCompose();
    return;
  }
  if (name === 'sea') {
    sidePanel.hidden = true;
    document.querySelectorAll('[data-panel].dock-item').forEach((item) => {
      const current = item.dataset.panel === 'sea';
      item.classList.toggle('is-active', current);
      current ? item.setAttribute('aria-current', 'page') : item.removeAttribute('aria-current');
    });
    return;
  }

  const bottlePanel = name === 'bottles';
  document.querySelector('[data-panel-eyebrow]').textContent = bottlePanel ? '漂流瓶收藏' : '雾岛海域';
  document.querySelector('[data-panel-title]').textContent = bottlePanel ? '漂流瓶册' : '今夜的星图';
  document.querySelector('[data-panel-copy]').textContent = bottlePanel
    ? (received ? '你的瓶册里有 ' + received + ' 封远方来信。每一只漂流瓶，都带着不同的星海故事。' : '收起漂流瓶后，它们会留在这里。今晚的海风还没写下第一行。')
    : '雾岛藏在月亮升起的方向。沿着星光航行，会遇见新的漂流瓶。';
  document.querySelector('[data-panel-count]').textContent = bottlePanel ? '已收藏 ' + received + ' 只' : '雾岛航路 · 夜间';
  sidePanel.hidden = false;
  document.querySelectorAll('[data-panel].dock-item').forEach((item) => {
    const current = item.dataset.panel === name;
    item.classList.toggle('is-active', current);
    current ? item.setAttribute('aria-current', 'page') : item.removeAttribute('aria-current');
  });
  document.querySelector('.panel-close').focus({ preventScroll: true });
}

castButton.addEventListener('pointerdown', beginCharge);
castButton.addEventListener('pointerup', releaseCharge);
castButton.addEventListener('pointercancel', cancelCharge);
castButton.addEventListener('lostpointercapture', cancelCharge);
castButton.addEventListener('click', (event) => {
  if (event.detail === 0 && phase === 'idle') startFishing();
});

document.querySelector('[data-collect]').addEventListener('click', updateCollection);
document.querySelector('[data-reward-close]').addEventListener('click', updateCollection);
rewardBackdrop.addEventListener('click', updateCollection);

document.querySelectorAll('[data-panel]').forEach((control) => {
  control.addEventListener('click', () => openPanel(control.dataset.panel));
});

searchButton.addEventListener('click', searchAgain);

document.querySelectorAll('[data-compose-close]').forEach((control) => {
  control.addEventListener('click', closeCompose);
});
composeSend.addEventListener('click', throwBoard);
composeDownload.addEventListener('click', saveComposeCard);
[composeName, composeGame, composeInput].forEach((field) => {
  field.addEventListener('input', updateComposePreview);
  field.addEventListener('change', updateComposePreview);
});
composeInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    throwBoard();
  }
});
document.querySelectorAll('[data-panel-close]').forEach((control) => {
  control.addEventListener('click', () => {
    sidePanel.hidden = true;
    const seaTab = document.querySelector('.dock-item[data-panel="sea"]');
    seaTab.classList.add('is-active');
    seaTab.setAttribute('aria-current', 'page');
    document.querySelector('[data-panel="bottles"].dock-item').classList.remove('is-active');
    document.querySelector('[data-panel="map"].dock-item').classList.remove('is-active');
  });
});

document.querySelector('[data-grade-toggle]').addEventListener('click', () => {
  const dawn = shell.dataset.grade !== 'dawn';
  shell.dataset.grade = dawn ? 'dawn' : 'night';
  document.querySelector('[data-grade-label]').textContent = dawn ? '雾岛将醒' : '月光正好';
  document.querySelector('.weather-moon').textContent = dawn ? '☼' : '☾';
  notify(dawn ? '切换到天色微亮' : '切换回月光夜航');
});

pauseControl.addEventListener('click', () => {
  const paused = shell.dataset.paused !== 'true';
  shell.dataset.paused = String(paused);
  pauseControl.setAttribute('aria-pressed', String(paused));
  pauseControl.setAttribute('aria-label', paused ? '继续海面动效' : '暂停海面动效');
  notify(paused ? '海面暂时静下来' : '海风与潮汐继续流动');
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (!compose.hidden) closeCompose();
    sidePanel.hidden = true;
    if (!reward.hidden) updateCollection();
  }
  if (event.key === ' ' && document.activeElement === castButton) event.preventDefault();
});
