'use strict';

const STATES = ['idle', 'working', 'waking', 'celebrate', 'sleep'];
const LANGUAGES = ['fa', 'en'];
const PERSONALITIES = ['mysterious', 'friendly', 'funny', 'serious', 'mentor'];
const THEMES = ['abyss', 'emerald', 'violet', 'crimson', 'gold'];

const DEFAULT_SETTINGS = Object.freeze({
  name: 'hacker',
  ownerName: 'Monster',
  personality: 'mysterious',
  theme: 'abyss',
  accentColor: '#22d3ee',
  language: 'fa',
  state: 'idle',
  scale: 1,
  opacity: 1,
  animationSpeed: 1,
  alwaysOnTop: true,
  clickThrough: false,
  autoStart: false,
  showBubble: true,
  glow: true,
  customQuotes: [],
  aiEnabled: false,
  aiBaseUrl: 'https://api.openai.com/v1',
  aiModel: 'gpt-4o-mini',
  customAvatar: null,
  position: null
});

function clamp(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function cleanText(value, fallback, maxLength = 40) {
  const text = String(value ?? '').trim().slice(0, maxLength);
  return text || fallback;
}

function normalizeSettings(input = {}) {
  const source = input && typeof input === 'object' ? input : {};
  const position = source.position;
  const quotes = Array.isArray(source.customQuotes)
    ? source.customQuotes.map((q) => String(q).trim().slice(0, 160)).filter(Boolean).slice(0, 50)
    : String(source.customQuotes || '').split('\n').map((q) => q.trim().slice(0, 160)).filter(Boolean).slice(0, 50);

  return {
    name: cleanText(source.name, DEFAULT_SETTINGS.name),
    ownerName: cleanText(source.ownerName, DEFAULT_SETTINGS.ownerName),
    personality: PERSONALITIES.includes(source.personality) ? source.personality : DEFAULT_SETTINGS.personality,
    theme: THEMES.includes(source.theme) ? source.theme : DEFAULT_SETTINGS.theme,
    accentColor: /^#[0-9a-f]{6}$/i.test(source.accentColor || '')
      ? source.accentColor.toLowerCase()
      : DEFAULT_SETTINGS.accentColor,
    language: LANGUAGES.includes(source.language) ? source.language : DEFAULT_SETTINGS.language,
    state: STATES.includes(source.state) ? source.state : DEFAULT_SETTINGS.state,
    scale: clamp(source.scale, 0.45, 1.8, DEFAULT_SETTINGS.scale),
    opacity: clamp(source.opacity, 0.25, 1, DEFAULT_SETTINGS.opacity),
    animationSpeed: clamp(source.animationSpeed, 0.4, 2.2, DEFAULT_SETTINGS.animationSpeed),
    alwaysOnTop: source.alwaysOnTop !== false,
    clickThrough: source.clickThrough === true,
    autoStart: source.autoStart === true,
    showBubble: source.showBubble !== false,
    glow: source.glow !== false,
    customQuotes: quotes,
    aiEnabled: source.aiEnabled === true,
    aiBaseUrl: cleanText(source.aiBaseUrl, DEFAULT_SETTINGS.aiBaseUrl, 200).replace(/\/+$/, ''),
    aiModel: cleanText(source.aiModel, DEFAULT_SETTINGS.aiModel, 100),
    customAvatar: typeof source.customAvatar === 'string' && source.customAvatar
      ? source.customAvatar
      : null,
    position: position && Number.isFinite(position.x) && Number.isFinite(position.y)
      ? { x: Math.round(position.x), y: Math.round(position.y) }
      : null
  };
}

module.exports = {
  DEFAULT_SETTINGS, LANGUAGES, PERSONALITIES, STATES, THEMES, normalizeSettings
};
