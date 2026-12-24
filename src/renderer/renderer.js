'use strict';

const api = window.hackerAvatar;
const $ = (selector) => document.querySelector(selector);

const appEl = $('#app');
const avatarEl = $('#avatar');
const bubbleEl = $('#bubble');
const messagesEl = $('#messages');
const form = $('#settingsForm');

let settings = null;
let bubbleTimer = null;
let history = [];

const STATE_LABELS = {
  fa: { idle: 'آرام', working: 'در حال کار', waking: 'بیدار شدن', celebrate: 'جشن', sleep: 'خواب' },
  en: { idle: 'Idle', working: 'Working', waking: 'Waking up', celebrate: 'Celebrating', sleep: 'Sleeping' }
};

const QUOTES = {
  fa: {
    mysterious: [
      'سایه‌ها آرام‌اند، {owner}. امروز چه رازی را باز می‌کنیم؟',
      'کتاب را ورق زدم؛ نوبت حرکت توست.',
      'من اینجام، درست بالای صفحهٔ زندگی‌ات.',
      'آرام باش؛ هر قفل، کلیدی دارد.'
    ],
    friendly: [
      'سلام {owner}! خوشحالم اینجایی.',
      'یه قدم کوچیک امروز، یه تغییر بزرگ فردا.',
      'من کنارت‌ام؛ از کجا شروع کنیم؟'
    ],
    funny: [
      'من بیدارم، ولی قهوه‌ام هنوز لود نشده.',
      'اگه باگ بود، الان داشت فرار می‌کرد.',
      '{owner}، امروز رسماً قراره بترکونیم.'
    ],
    serious: [
      'آماده‌ام. مهم‌ترین کار امروز چیست؟',
      'تمرکز، اجرا، نتیجه.',
      'برنامه مشخص است؛ شروع می‌کنیم.'
    ],
    mentor: [
      '{owner}، اول هدف را روشن کن؛ مسیر خودش پیدا می‌شود.',
      'اشتباه، داده است؛ از آن یاد بگیر.',
      'آهسته ولی پیوسته، همیشه برنده است.'
    ]
  },
  en: {
    mysterious: [
      'The shadows are calm, {owner}. What secret shall we open today?',
      'I turned the page. Your move.',
      'I am here, watching over your desktop.'
    ],
    friendly: ['Hey {owner}! Good to see you.', 'One small step today, one big change tomorrow.'],
    funny: ['I am awake. My coffee is still loading.', 'If it were a bug, it would be running by now.'],
    serious: ['Ready. What is the most important task today?', 'Focus. Execute. Deliver.'],
    mentor: ['Clarify the goal first; the path will reveal itself.', 'Slow and steady wins.']
  }
};

function fill(text) {
  return String(text)
    .replaceAll('{owner}', settings?.ownerName || 'Monster')
    .replaceAll('{name}', settings?.name || 'hacker');
}

function speak(customText) {
  if (!settings?.showBubble) return;
  const pool = settings.customQuotes?.length
    ? settings.customQuotes
    : (QUOTES[settings.language]?.[settings.personality] || QUOTES.fa.mysterious);
  bubbleEl.textContent = fill(customText || pool[Math.floor(Math.random() * pool.length)]);
  bubbleEl.classList.add('visible');
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => bubbleEl.classList.remove('visible'), 5200);
}

function addMessage(role, text) {
  const el = document.createElement('div');
  el.className = `message ${role}`;
  el.textContent = text;
  messagesEl.appendChild(el);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  history.push({ role, content: text });
  history = history.slice(-24);
}

function offlineReply(input) {
  const text = input.trim().toLowerCase();
  const fa = settings.language === 'fa';
  const now = new Date();
  if (/ساعت|time/.test(text)) {
    return fa
      ? `الان ساعت ${now.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })} است، ${settings.ownerName}.`
      : `It is ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}, ${settings.ownerName}.`;
  }
  if (/تاریخ|امروز|date|today/.test(text)) {
    return fa
      ? `امروز ${now.toLocaleDateString('fa-IR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} است.`
      : `Today is ${now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}.`;
  }
  if (/سلام|درود|hello|hi\b|hey/.test(text)) {
    return fill((QUOTES[settings.language][settings.personality] || QUOTES.fa.mysterious)[0]);
  }
  if (/اسمت|نامت|your name|who are you|کی هستی/.test(text)) {
    return fa
      ? `من ${settings.name} هستم؛ همدم شناور تو روی دسکتاپ ویندوز.`
      : `I am ${settings.name}, your floating Windows desktop companion.`;
  }
  if (/انگیزه|خسته|motivat|tired/.test(text)) {
    return fa
      ? `${settings.ownerName}، لازم نیست همه‌چیز را همین حالا حل کنی. فقط قدم بعدی را بردار؛ من اینجام.`
      : `${settings.ownerName}, you do not need to solve everything now. Take the next step; I am here.`;
  }
  if (/شوخی|joke/.test(text)) {
    return fa
      ? 'چرا برنامه‌نویس‌ها تاریکی را دوست دارند؟ چون نور، باگ‌ها را بیدار می‌کند!'
      : 'Why do programmers love the dark? Because light attracts bugs!';
  }
  if (/کمک|help|چیکار|چه کار/.test(text)) {
    return fa
      ? 'می‌توانی روی من کلیک کنی تا حرف بزنم، با چرخ موس اندازه‌ام را تغییر بدهی، تصویر جدید رویم بیندازی، یا از پنل شخصی‌سازی اسم، شخصیت، تم و جمله‌هایم را عوض کنی. برای چت کامل‌تر، هوش مصنوعی را در شخصی‌سازی فعال کن.'
      : 'Click me to make me speak, scroll to resize me, drop a new image on me, or customize my name, personality, theme and quotes. Enable AI in Personalize for a full chat.';
  }
  return fa
    ? `شنیدم، ${settings.ownerName}: «${input.trim()}». در حالت آفلاین کنارتم؛ اگر هوش مصنوعی را فعال کنی، مثل یک دستیار کامل جواب می‌دهم.`
    : `I heard you, ${settings.ownerName}: “${input.trim()}”. I am with you offline; enable AI and I will answer like a full assistant.`;
}

function applySettings(next) {
  settings = next;
  document.documentElement.lang = settings.language;
  document.documentElement.dir = settings.language === 'fa' ? 'rtl' : 'ltr';
  appEl.className = `theme-${settings.theme} state-${settings.state}${$('#panel').hidden ? '' : ' expanded'}`;
  appEl.style.setProperty('--accent', settings.accentColor);
  appEl.style.setProperty('--speed', settings.animationSpeed);
  $('#displayName').textContent = settings.name;
  $('#stateLabel').textContent = STATE_LABELS[settings.language][settings.state];
  $('#glow').classList.toggle('off', !settings.glow);
  avatarEl.src = settings.customAvatarUrl || '../../assets/avatar.png';
  $('#chatInput').placeholder = settings.language === 'fa'
    ? `با ${settings.name} حرف بزن…`
    : `Talk to ${settings.name}…`;
  $('#aiHint').textContent = settings.aiEnabled && settings.hasAiKey
    ? (settings.language === 'fa' ? 'چت هوش مصنوعی فعال است.' : 'AI chat is enabled.')
    : (settings.language === 'fa'
      ? 'حالت آفلاین فعال است. برای چت هوش مصنوعی، از شخصی‌سازی کلید خودت را اضافه کن.'
      : 'Offline mode. Add your own key in Personalize to enable AI chat.');

  for (const [key, value] of Object.entries(settings)) {
    const field = form.elements.namedItem(key);
    if (!field) continue;
    if (field.type === 'checkbox') field.checked = Boolean(value);
    else if (key === 'customQuotes') field.value = (value || []).join('\n');
    else field.value = value;
  }
  $('#scaleOut').textContent = `${Math.round(settings.scale * 100)}%`;
  $('#opacityOut').textContent = `${Math.round(settings.opacity * 100)}%`;
  $('#speedOut').textContent = `${settings.animationSpeed.toFixed(1)}×`;
}

function openPanel(tab = 'chat') {
  const panel = $('#panel');
  panel.hidden = false;
  appEl.classList.add('expanded');
  api.setExpanded(true);
  $('#chatPane').hidden = tab !== 'chat';
  $('#customizePane').hidden = tab !== 'customize';
  $('#tabChat').classList.toggle('active', tab === 'chat');
  $('#tabCustomize').classList.toggle('active', tab === 'customize');
  if (tab === 'chat') setTimeout(() => $('#chatInput').focus(), 60);
}

function closePanel() {
  $('#panel').hidden = true;
  appEl.classList.remove('expanded');
  api.setExpanded(false);
}

let drag = null;
function startDrag(event) {
  if (event.button !== 0) return;
  drag = { x: event.screenX, y: event.screenY, moved: false };
  event.currentTarget.setPointerCapture?.(event.pointerId);
}
function moveDrag(event) {
  if (!drag) return;
  const dx = event.screenX - drag.x;
  const dy = event.screenY - drag.y;
  if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
  if (drag.moved && (dx || dy)) {
    api.moveBy(dx, dy);
    drag.x = event.screenX;
    drag.y = event.screenY;
  }
}
function endDrag() {
  if (!drag) return;
  if (drag.moved) api.savePosition();
  else speak();
  drag = null;
}
for (const el of [avatarEl, $('#identity')]) {
  el.addEventListener('pointerdown', startDrag);
  el.addEventListener('pointermove', moveDrag);
  el.addEventListener('pointerup', endDrag);
  el.addEventListener('pointercancel', () => { drag = null; });
}
avatarEl.addEventListener('error', () => { avatarEl.src = '../../assets/icon.png'; });
avatarEl.addEventListener('dblclick', () => openPanel('chat'));
document.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  api.showContextMenu();
});
avatarEl.addEventListener('wheel', async (event) => {
  event.preventDefault();
  const next = Math.min(1.8, Math.max(0.45, settings.scale + (event.deltaY < 0 ? 0.07 : -0.07)));
  applySettings(await api.updateSettings({ scale: Number(next.toFixed(2)) }));
}, { passive: false });

$('#chatButton').addEventListener('click', () => openPanel('chat'));
$('#customizeButton').addEventListener('click', () => openPanel('customize'));
$('#speakButton').addEventListener('click', () => speak());
$('#hideButton').addEventListener('click', () => api.hide());
$('#closePanel').addEventListener('click', closePanel);
$('#tabChat').addEventListener('click', () => openPanel('chat'));
$('#tabCustomize').addEventListener('click', () => openPanel('customize'));

form.addEventListener('input', async (event) => {
  const field = event.target;
  if (!field.name) return;
  let value = field.type === 'checkbox' ? field.checked : field.value;
  if (['scale', 'opacity', 'animationSpeed'].includes(field.name)) value = Number(value);
  applySettings(await api.updateSettings({ [field.name]: value }));
});
$('#chooseAvatar').addEventListener('click', async () => applySettings(await api.chooseAvatar()));
$('#resetAvatar').addEventListener('click', async () => applySettings(await api.updateSettings({ customAvatar: null })));
$('#saveAiKey').addEventListener('click', async () => {
  const key = $('#aiKey').value;
  applySettings(await api.setAiKey(key));
  $('#aiKey').value = '';
  speak(settings.language === 'fa' ? 'کلید هوش مصنوعی امن ذخیره شد.' : 'AI key saved securely.');
});

$('#chatForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const input = $('#chatInput');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  addMessage('user', text);
  await api.updateSettings({ state: 'working' });
  let reply;
  try {
    const result = await api.chat(history);
    reply = result.ok ? result.text : offlineReply(text);
  } catch {
    reply = settings.language === 'fa'
      ? 'اتصال هوش مصنوعی برقرار نشد؛ آدرس، مدل و کلید را در شخصی‌سازی بررسی کن.'
      : 'AI connection failed. Check the endpoint, model and key in Personalize.';
  }
  addMessage('assistant', reply);
  speak(reply.length > 110 ? `${reply.slice(0, 110)}…` : reply);
  await api.updateSettings({ state: 'idle' });
});

for (const eventName of ['dragenter', 'dragover']) {
  document.addEventListener(eventName, (event) => {
    event.preventDefault();
    document.body.classList.add('dragging-file');
  });
}
document.addEventListener('dragleave', (event) => {
  if (!event.relatedTarget) document.body.classList.remove('dragging-file');
});
document.addEventListener('drop', async (event) => {
  event.preventDefault();
  document.body.classList.remove('dragging-file');
  const file = event.dataTransfer.files?.[0];
  if (!file || !file.type.startsWith('image/')) return;
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  applySettings(await api.saveDroppedAvatar(dataUrl));
  speak(settings.language === 'fa' ? 'ظاهر جدیدم را دوست دارم.' : 'I like my new look.');
});

api.onSettings(applySettings);
api.onSpeak(() => speak());
api.onOpenPanel((tab) => openPanel(tab));

(async () => {
  applySettings(await api.getSettings());
  addMessage('assistant', fill((QUOTES[settings.language][settings.personality] || QUOTES.fa.mysterious)[0]));
  setTimeout(() => speak(), 650);
})();
