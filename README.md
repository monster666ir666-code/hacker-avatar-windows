<div align="center">

# 🧙 Hacker Avatar for Windows

### Windows desktop pet & floating avatar companion — آواتار شناور و همدم دسکتاپ ویندوز

![Hacker Avatar preview](docs/preview.svg)

[![Windows](https://img.shields.io/badge/Windows-7%20to%2011-0078D6?logo=windows&logoColor=white)](#download)
[![Electron](https://img.shields.io/badge/Electron-22%20(Win7%2B)-47848F?logo=electron&logoColor=white)](https://www.electronjs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

**Windows 7/8/10/11 desktop pet · virtual companion · animated avatar widget · Persian + English · customizable · offline chat · optional AI**

همدم مجازی فارسی و انگلیسی برای دسکتاپ ویندوز؛ آواتار متحرک، قابل شخصی‌سازی، چت آفلاین و هوش مصنوعی اختیاری.

⭐ If this little masked scholar makes your desktop feel alive, give the project a star!

</div>

---

## ✨ What is it?

**Hacker Avatar** turns an avatar into a living Windows desktop companion. It floats transparently above your work, breathes and changes mood, speaks in a bubble, remembers where you left it, and can chat with you.

It starts as **hacker**, Monster's mysterious masked scholar — but everything is yours to personalize.

## 🚀 Features

- 🪟 **Native Windows experience** — NSIS installer + portable `.exe`, Start Menu/Desktop shortcuts, system tray
- 👻 **Transparent floating avatar** — frameless, always-on-top, draggable anywhere
- 🎭 **Animated states** — idle, working, waking up, celebrating and sleeping
- 💬 **Speech bubble + chat panel** — talk to your companion without leaving the desktop
- 🧠 **Optional AI chat** — bring your own OpenAI-compatible endpoint, model and API key
- 🔐 **Secure key storage** — the API key is encrypted with Windows-backed Electron `safeStorage`; it is never committed to GitHub
- 🌐 **Persian and English UI** — full RTL support
- 🎨 **Deep personalization**
  - Avatar name and your name
  - Personality: mysterious, friendly, funny, serious or mentor
  - Five themes + any accent color
  - Size, opacity and animation speed
  - Your own quotes (use `{owner}` and `{name}`)
  - Replace the avatar by choosing or drag-and-dropping any image
- 🖱️ **Delightful controls** — scroll on the avatar to resize, double-click to chat, right-click for the full menu
- ⌨️ **Global shortcuts** — `Ctrl+Shift+H` show/hide, `Ctrl+Shift+A` cycle mood
- 🔁 **Auto-start with Windows**, click-through mode, glow effect and position memory

## 📥 Download

1. Open the repository's **Releases** page.
2. Download `Hacker-Avatar-1.0.2-win7-x64-Setup.exe` for 64-bit Windows or `Hacker-Avatar-1.0.2-win7-ia32-Setup.exe` for 32-bit Windows 7/8. Portable builds are also available if you prefer no installation.
3. Run it — hacker appears at the bottom-right of your desktop.

> Free code signing provided by SignPath.io, certificate by SignPath Foundation (application submitted; signing will be enabled after approval).
>
> Windows SmartScreen may warn about unsigned open-source apps. Choose **More info → Run anyway** only if you downloaded the file from this repository's Releases.

## 🎛️ Controls

| Action | Result |
| --- | --- |
| Drag avatar / name pill | Move it anywhere |
| Click avatar | It says something |
| Double-click avatar | Open chat |
| Mouse wheel on avatar | Resize |
| Right-click | Full menu: mood, size, opacity, language, avatar, auto-start… |
| Drop an image on it | Become that avatar |
| `Ctrl+Shift+H` | Show / hide |
| `Ctrl+Shift+A` | Next mood |

## 🧠 Optional AI chat

Offline replies work with no account and no key (greetings, time, date, motivation, jokes and help).

For a full assistant:

1. Open **Personalize (✦)**.
2. Enable **AI chat**.
3. Enter an OpenAI-compatible base URL (for example `https://api.openai.com/v1`), a model name and your API key.
4. Click **Save key securely**.

Your key stays on your own Windows device, encrypted at rest. Never paste a real key into an issue, screenshot or commit.

## 🛠️ Development

Requirements: Windows 7 SP1, 8, 8.1, 10 or 11 (64-bit and 32-bit builds); Node.js 20+ for development. Electron 22 is pinned intentionally because it is the last Electron line supporting Windows 7/8/8.1.

```powershell
git clone https://github.com/monster666ir666-code/hacker-avatar-windows.git
cd hacker-avatar-windows
npm install
npm start
```

Run checks:

```powershell
npm test
npm run lint
```

Build the Windows installer and portable app:

```powershell
npm run dist:win
```

Artifacts are written to `release/`. Pushing a version tag such as `v1.0.2` also triggers the GitHub Actions release workflow, which builds on Windows and attaches both `.exe` files to a GitHub Release.

## 🗂️ Project structure

```text
src/
  main/       Electron main process, tray, menus, shortcuts, secure AI key storage
  renderer/   Avatar stage, speech bubble, chat and personalization panel
  shared/     Validated settings model shared by main + tests
assets/       Default avatar and icons (base64 sources, decoded by `npm run prepare-assets`)
build/        Windows .ico
docs/         README preview image
test/         Node test suite
.github/      CI, Windows release workflow, issue templates
```

## 🗺️ Roadmap

- [ ] Animated WebM avatar packs and a community gallery
- [ ] Voice input and text-to-speech
- [ ] Pomodoro / focus companion mode
- [ ] Reminder and calendar awareness
- [ ] Microsoft Store package
- [ ] More languages

Ideas and pull requests are very welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).

---

<div dir="rtl" align="right">

## 🇮🇷 فارسی

**Hacker Avatar** آواتار بالای صفحه را به یک همدم زنده روی دسکتاپ ویندوز تبدیل می‌کند؛ شفاف و شناور روی بقیه پنجره‌ها، با انیمیشن، حباب گفت‌وگو، چت آفلاین و چت هوش مصنوعی اختیاری.

همه‌چیز قابل شخصی‌سازی است: اسم آواتار، اسم تو، شخصیت، زبان فارسی/انگلیسی، تم و رنگ، اندازه، شفافیت، سرعت انیمیشن، جمله‌های دلخواه و حتی خود تصویر آواتار؛ کافی است تصویر جدید را رویش بیندازی.

اگر این پروژه را دوست داشتی، با یک ⭐ در گیت‌هاب حمایتش کن.

</div>

## 📄 License

[MIT](LICENSE) © 2026 Monster


## Code signing

See the [code signing policy](CODE_SIGNING.md).


## 🔎 Keywords

windows desktop pet, desktop companion, floating avatar, animated avatar, virtual assistant, desktop widget, Electron app, Windows 7 app, Windows 10 desktop pet, Persian desktop companion, customizable avatar, AI companion, آواتار دسکتاپ، همدم مجازی، دستیار دسکتاپ ویندوز.
