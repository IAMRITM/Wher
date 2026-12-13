<p align="center"><img src="logo.svg" width="110" alt="Wher logo"></p>

<h1 align="center">Wher — وسیله‌م کجاست؟</h1>

<p align="center">A fast, offline-first PWA to remember where you put things. Built by <a href="https://TheRITM.cv">RITM</a>.</p>

## Features

- 📷 Add any item with a photo (auto-compressed) and its place
- 🔎 Instant search across names, places, tags and notes (Persian-aware)
- 📍 Nested places like `Bedroom › Closet › Drawer 2`, auto-created as you type
- ▦ Printable QR labels for boxes and drawers that open straight to their contents
- 📲 Installable PWA, works fully offline
- 🔒 Private by design: data stays on your device (IndexedDB)
- 💾 Backup and restore as JSON

## Run locally

Any static server works:

```bash
npx serve .
```

## Stack

Vanilla HTML, CSS and JavaScript. No build step. QR codes by [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT).

---

© RITM · [TheRITM.cv](https://TheRITM.cv)
