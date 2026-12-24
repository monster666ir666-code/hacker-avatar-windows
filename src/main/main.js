'use strict';

const fs = require('node:fs');
const http = require('node:http');
const https = require('node:https');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const {
  app,
  BrowserWindow,
  dialog,
  globalShortcut,
  ipcMain,
  Menu,
  nativeImage,
  safeStorage,
  screen,
  shell,
  Tray
} = require('electron');
const { normalizeSettings, STATES } = require('../shared/settings');

const BASE_WIDTH = 370;
const BASE_HEIGHT = 440;
const EXPANDED_HEIGHT = 700;
const ROOT = path.join(__dirname, '..', '..');

let mainWindow = null;
let tray = null;
let settings = normalizeSettings();
let settingsFile = null;
let quitting = false;
let expanded = false;

const TEXT = {
  fa: {
    show: 'نمایش آواتار', hide: 'پنهان‌کردن آواتار', speak: 'یه جمله بگو',
    state: 'حالت آواتار', idle: 'آرام', working: 'در حال کار', waking: 'بیدار شدن',
    celebrate: 'جشن', sleep: 'خواب', size: 'اندازه', small: 'کوچک', medium: 'متوسط',
    large: 'بزرگ', opacity: 'شفافیت', alwaysOnTop: 'همیشه روی بقیه پنجره‌ها',
    clickThrough: 'عبور کلیک از آواتار', autoStart: 'اجرا هنگام روشن‌شدن ویندوز',
    bubble: 'نمایش حباب گفت‌وگو', glow: 'هاله نورانی', language: 'زبان',
    chat: 'گفت‌وگو با آواتار', personalize: 'شخصی‌سازی…',
    chooseAvatar: 'انتخاب تصویر آواتار…', resetAvatar: 'بازگرداندن آواتار اصلی',
    resetPosition: 'بازگرداندن موقعیت', github: 'صفحه پروژه در گیت‌هاب', quit: 'خروج'
  },
  en: {
    show: 'Show avatar', hide: 'Hide avatar', speak: 'Say something',
    state: 'Avatar state', idle: 'Idle', working: 'Working', waking: 'Waking up',
    celebrate: 'Celebrate', sleep: 'Sleep', size: 'Size', small: 'Small', medium: 'Medium',
    large: 'Large', opacity: 'Opacity', alwaysOnTop: 'Always on top',
    clickThrough: 'Click-through', autoStart: 'Start with Windows',
    bubble: 'Show speech bubble', glow: 'Glow effect', language: 'Language',
    chat: 'Chat with avatar', personalize: 'Personalize…',
    chooseAvatar: 'Choose avatar image…', resetAvatar: 'Restore default avatar',
    resetPosition: 'Reset position', github: 'Project on GitHub', quit: 'Quit'
  }
};

function t() { return TEXT[settings.language] || TEXT.fa; }

function loadSettings() {
  settingsFile = path.join(app.getPath('userData'), 'settings.json');
  try {
    settings = normalizeSettings(JSON.parse(fs.readFileSync(settingsFile, 'utf8')));
  } catch {
    settings = normalizeSettings();
  }
}

function persistSettings() {
  if (!settingsFile) return;
  fs.mkdirSync(path.dirname(settingsFile), { recursive: true });
  fs.writeFileSync(settingsFile, JSON.stringify(settings, null, 2));
}

function publicSettings() {
  const customPath = settings.customAvatar;
  return {
    ...settings,
    hasAiKey: hasAiKey(),
    customAvatarUrl: customPath && fs.existsSync(customPath)
      ? pathToFileURL(customPath).href
      : null
  };
}

function broadcastSettings() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('settings:changed', publicSettings());
  }
  refreshTrayMenu();
}

function windowSize(scale = settings.scale) {
  return {
    width: Math.round(BASE_WIDTH * scale),
    height: Math.round((expanded ? EXPANDED_HEIGHT : BASE_HEIGHT) * scale)
  };
}

function aiKeyFile() { return path.join(app.getPath('userData'), 'ai-key.bin'); }
function hasAiKey() { try { return fs.existsSync(aiKeyFile()) && fs.statSync(aiKeyFile()).size > 0; } catch { return false; } }
function readAiKey() {
  if (!hasAiKey()) return '';
  const raw = fs.readFileSync(aiKeyFile());
  try {
    return safeStorage.isEncryptionAvailable()
      ? safeStorage.decryptString(raw)
      : raw.toString('utf8');
  } catch { return ''; }
}
function writeAiKey(key) {
  const value = String(key || '').trim();
  if (!value) { try { fs.unlinkSync(aiKeyFile()); } catch { /* already gone */ } return; }
  const data = safeStorage.isEncryptionAvailable()
    ? safeStorage.encryptString(value)
    : Buffer.from(value, 'utf8');
  fs.writeFileSync(aiKeyFile(), data, { mode: 0o600 });
}

const PERSONALITY_PROMPTS = {
  mysterious: 'mysterious, calm and poetic, like a masked scholar',
  friendly: 'warm, friendly and encouraging',
  funny: 'playful and witty, with light humor',
  serious: 'direct, precise and professional',
  mentor: 'wise and supportive, like a mentor'
};

function postJson(urlString, payload, apiKey) {
  return new Promise((resolve, reject) => {
    const url = new URL(urlString);
    const body = JSON.stringify(payload);
    const transport = url.protocol === 'http:' ? http : https;
    const request = transport.request(url, {
      method: 'POST',
      timeout: 60000,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
        Authorization: `Bearer ${apiKey}`
      }
    }, (response) => {
      const chunks = [];
      response.on('data', (chunk) => chunks.push(chunk));
      response.on('end', () => {
        if (response.statusCode < 200 || response.statusCode >= 300) {
          reject(new Error(`AI request failed (${response.statusCode})`));
          return;
        }
        try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
        catch { reject(new Error('AI returned invalid JSON')); }
      });
    });
    request.on('timeout', () => request.destroy(new Error('AI request timed out')));
    request.on('error', reject);
    request.end(body);
  });
}

async function chatWithAi(messages) {
  const key = readAiKey();
  if (!settings.aiEnabled || !key) return { ok: false, reason: 'not-configured' };
  const history = (Array.isArray(messages) ? messages : [])
    .filter((m) => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string')
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
  const system = [
    `You are ${settings.name}, a personal desktop companion avatar for ${settings.ownerName}.`,
    `Your personality is ${PERSONALITY_PROMPTS[settings.personality] || PERSONALITY_PROMPTS.mysterious}.`,
    settings.language === 'fa'
      ? 'Reply in Persian unless the user writes in another language.'
      : 'Reply in English unless the user writes in another language.',
    'Keep replies concise and helpful. You live as a floating avatar on the Windows desktop.'
  ].join(' ');
  // Use Node's http/https directly: Electron 22 (the last line supporting
  // Windows 7/8/8.1) ships Node 16, which has no stable global fetch.
  const data = await postJson(`${settings.aiBaseUrl}/chat/completions`, {
    model: settings.aiModel,
    messages: [{ role: 'system', content: system }, ...history],
    temperature: 0.8
  }, key);
  const text = data?.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error('AI returned an empty reply');
  return { ok: true, text };
}

function defaultPosition() {
  const { workArea } = screen.getPrimaryDisplay();
  const size = windowSize();
  return {
    x: workArea.x + workArea.width - size.width - 24,
    y: workArea.y + workArea.height - size.height - 12
  };
}

function clampToWorkArea(x, y) {
  const size = windowSize();
  const display = screen.getDisplayNearestPoint({ x, y });
  const area = display.workArea;
  return {
    x: Math.min(area.x + area.width - 80, Math.max(area.x - size.width + 80, x)),
    y: Math.min(area.y + area.height - 80, Math.max(area.y, y))
  };
}

function applyWindowSettings({ resize = false } = {}) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.setAlwaysOnTop(settings.alwaysOnTop, 'floating');
  mainWindow.setOpacity(settings.opacity);
  mainWindow.setIgnoreMouseEvents(settings.clickThrough, { forward: true });
  if (resize) {
    const bounds = mainWindow.getBounds();
    const size = windowSize();
    mainWindow.setBounds({
      x: bounds.x + bounds.width - size.width,
      y: bounds.y + bounds.height - size.height,
      ...size
    });
  }
  if (process.platform === 'win32' || process.platform === 'darwin') {
    app.setLoginItemSettings({ openAtLogin: settings.autoStart });
  }
}

function updateSettings(patch) {
  const previousScale = settings.scale;
  settings = normalizeSettings({ ...settings, ...(patch || {}) });
  persistSettings();
  applyWindowSettings({ resize: settings.scale !== previousScale });
  broadcastSettings();
  return publicSettings();
}

function saveWindowPosition() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const [x, y] = mainWindow.getPosition();
  settings = normalizeSettings({ ...settings, position: { x, y } });
  persistSettings();
}

function toggleWindow() {
  if (!mainWindow) return;
  if (mainWindow.isVisible()) mainWindow.hide();
  else { mainWindow.show(); mainWindow.focus(); }
  refreshTrayMenu();
}

function resetPosition() {
  if (!mainWindow) return;
  const pos = defaultPosition();
  mainWindow.setPosition(pos.x, pos.y);
  saveWindowPosition();
  mainWindow.show();
}

async function chooseAvatar() {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: t().chooseAvatar,
    properties: ['openFile'],
    filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'] }]
  });
  if (result.canceled || !result.filePaths[0]) return publicSettings();
  const source = result.filePaths[0];
  const ext = path.extname(source).toLowerCase() || '.png';
  const destination = path.join(app.getPath('userData'), `custom-avatar${ext}`);
  fs.copyFileSync(source, destination);
  return updateSettings({ customAvatar: destination });
}

function saveDroppedAvatar(dataUrl) {
  const match = /^data:image\/(png|jpeg|webp|gif);base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ''));
  if (!match) throw new Error('Unsupported image');
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 10 * 1024 * 1024) throw new Error('Image is larger than 10 MB');
  const ext = match[1] === 'jpeg' ? '.jpg' : `.${match[1]}`;
  const destination = path.join(app.getPath('userData'), `custom-avatar${ext}`);
  fs.writeFileSync(destination, buffer);
  return updateSettings({ customAvatar: destination });
}

function buildMenu() {
  const labels = t();
  const stateItems = STATES.map((state) => ({
    label: labels[state],
    type: 'radio',
    checked: settings.state === state,
    click: () => updateSettings({ state })
  }));
  const sizeItems = [
    [labels.small, 0.65], [labels.medium, 1], [labels.large, 1.35]
  ].map(([label, scale]) => ({
    label, type: 'radio', checked: Math.abs(settings.scale - scale) < 0.03,
    click: () => updateSettings({ scale })
  }));
  const opacityItems = [1, 0.85, 0.65, 0.45].map((opacity) => ({
    label: `${Math.round(opacity * 100)}%`, type: 'radio',
    checked: Math.abs(settings.opacity - opacity) < 0.03,
    click: () => updateSettings({ opacity })
  }));

  return Menu.buildFromTemplate([
    { label: mainWindow?.isVisible() ? labels.hide : labels.show, click: toggleWindow },
    {
      label: labels.speak,
      click: () => {
        mainWindow?.show();
        mainWindow?.webContents.send('avatar:speak');
      }
    },
    {
      label: labels.chat,
      click: () => { mainWindow?.show(); mainWindow?.webContents.send('panel:open', 'chat'); }
    },
    {
      label: labels.personalize,
      click: () => { mainWindow?.show(); mainWindow?.webContents.send('panel:open', 'customize'); }
    },
    { type: 'separator' },
    { label: labels.state, submenu: stateItems },
    { label: labels.size, submenu: sizeItems },
    { label: labels.opacity, submenu: opacityItems },
    { type: 'separator' },
    {
      label: labels.alwaysOnTop, type: 'checkbox', checked: settings.alwaysOnTop,
      click: (item) => updateSettings({ alwaysOnTop: item.checked })
    },
    {
      label: labels.clickThrough, type: 'checkbox', checked: settings.clickThrough,
      click: (item) => updateSettings({ clickThrough: item.checked })
    },
    {
      label: labels.bubble, type: 'checkbox', checked: settings.showBubble,
      click: (item) => updateSettings({ showBubble: item.checked })
    },
    {
      label: labels.glow, type: 'checkbox', checked: settings.glow,
      click: (item) => updateSettings({ glow: item.checked })
    },
    {
      label: labels.autoStart, type: 'checkbox', checked: settings.autoStart,
      click: (item) => updateSettings({ autoStart: item.checked })
    },
    {
      label: labels.language,
      submenu: [
        { label: 'فارسی', type: 'radio', checked: settings.language === 'fa', click: () => updateSettings({ language: 'fa' }) },
        { label: 'English', type: 'radio', checked: settings.language === 'en', click: () => updateSettings({ language: 'en' }) }
      ]
    },
    { type: 'separator' },
    { label: labels.chooseAvatar, click: () => { void chooseAvatar(); } },
    { label: labels.resetAvatar, click: () => updateSettings({ customAvatar: null }) },
    { label: labels.resetPosition, click: resetPosition },
    { type: 'separator' },
    {
      label: labels.github,
      click: () => { void shell.openExternal('https://github.com/monster666ir666-code/hacker-avatar-windows'); }
    },
    {
      label: labels.quit,
      click: () => { quitting = true; app.quit(); }
    }
  ]);
}

function refreshTrayMenu() {
  if (tray && !tray.isDestroyed()) tray.setContextMenu(buildMenu());
}

function createTray() {
  const iconPath = path.join(ROOT, 'assets', 'tray.png');
  const icon = nativeImage.createFromPath(iconPath).resize({ width: 32, height: 32 });
  tray = new Tray(icon);
  tray.setToolTip('Hacker Avatar');
  tray.on('click', toggleWindow);
  tray.on('double-click', toggleWindow);
  refreshTrayMenu();
}

function createWindow() {
  const size = windowSize();
  const pos = settings.position
    ? clampToWorkArea(settings.position.x, settings.position.y)
    : defaultPosition();

  mainWindow = new BrowserWindow({
    ...size,
    ...pos,
    show: true,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    alwaysOnTop: settings.alwaysOnTop,
    resizable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    skipTaskbar: false,
    hasShadow: false,
    icon: path.join(ROOT, 'assets', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false
    }
  });

  const revealWindow = () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    applyWindowSettings();
    if (settings.opacity < 0.85) {
      settings = normalizeSettings({ ...settings, opacity: 1 });
      persistSettings();
      mainWindow.setOpacity(1);
    }
    mainWindow.setOpacity(1);
    mainWindow.show();
    mainWindow.moveTop();
    mainWindow.webContents.invalidate();
    const bounds = mainWindow.getBounds();
    mainWindow.setBounds({ ...bounds, width: bounds.width + 1 });
    mainWindow.setBounds(bounds);
  };
  mainWindow.loadFile(path.join(ROOT, 'src', 'renderer', 'index.html'));
  mainWindow.once('ready-to-show', revealWindow);
  mainWindow.webContents.once('did-finish-load', revealWindow);
  // Never leave the companion running invisibly if a paint event is missed.
  setTimeout(revealWindow, 1200);
  mainWindow.on('moved', saveWindowPosition);
  mainWindow.on('close', (event) => {
    if (!quitting) {
      event.preventDefault();
      mainWindow.hide();
      refreshTrayMenu();
    }
  });
}

function registerIpc() {
  ipcMain.handle('settings:get', () => publicSettings());
  ipcMain.handle('settings:update', (_event, patch) => updateSettings(patch));
  ipcMain.handle('avatar:choose', () => chooseAvatar());
  ipcMain.handle('avatar:save-dropped', (_event, dataUrl) => saveDroppedAvatar(dataUrl));
  ipcMain.on('menu:show', () => buildMenu().popup({ window: mainWindow }));
  ipcMain.handle('ai:set-key', (_event, key) => { writeAiKey(key); broadcastSettings(); return publicSettings(); });
  ipcMain.handle('ai:chat', (_event, messages) => chatWithAi(messages));
  ipcMain.on('window:set-expanded', (_event, value) => {
    expanded = Boolean(value);
    if (!mainWindow || mainWindow.isDestroyed()) return;
    const bounds = mainWindow.getBounds();
    const size = windowSize();
    mainWindow.setBounds({
      x: bounds.x + bounds.width - size.width,
      y: Math.max(0, bounds.y + bounds.height - size.height),
      ...size
    });
  });
  ipcMain.on('window:hide', () => { mainWindow?.hide(); refreshTrayMenu(); });
  ipcMain.on('window:save-position', saveWindowPosition);
  ipcMain.on('window:move-by', (_event, { dx, dy }) => {
    if (!mainWindow || !Number.isFinite(dx) || !Number.isFinite(dy)) return;
    const [x, y] = mainWindow.getPosition();
    const next = clampToWorkArea(x + dx, y + dy);
    mainWindow.setPosition(next.x, next.y);
  });
}

// Software rendering keeps transparent windows reliable across a wide
// range of Windows graphics hardware and drivers.
app.disableHardwareAcceleration();
app.commandLine.appendSwitch('disable-gpu');

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      mainWindow.setOpacity(1);
      mainWindow.show();
      mainWindow.moveTop();
      mainWindow.webContents.invalidate();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    loadSettings();
    registerIpc();
    createWindow();
    createTray();
    globalShortcut.register('CommandOrControl+Shift+H', toggleWindow);
    globalShortcut.register('CommandOrControl+Shift+A', () => {
      const index = STATES.indexOf(settings.state);
      updateSettings({ state: STATES[(index + 1) % STATES.length] });
      mainWindow?.show();
    });
  });

  app.on('activate', () => {
    if (!mainWindow || mainWindow.isDestroyed()) createWindow();
    else mainWindow.show();
  });
  app.on('before-quit', () => { quitting = true; saveWindowPosition(); });
  app.on('will-quit', () => globalShortcut.unregisterAll());
  app.on('window-all-closed', () => { /* Keep living in the system tray. */ });
}
