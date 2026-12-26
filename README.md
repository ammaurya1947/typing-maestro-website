# Typing Maestro — Official Website & Multi-Platform Release Hub

Live website: **https://ammaurya1947.github.io/typing-maestro-website/**
Main C++/SDL3 app repository: **https://github.com/ammaurya1947/Antigem-typing-code**

## Features

- **Cross-Platform Downloads (`index.html#downloads`)**: Dedicated download cards for **Android** (`.apk` / `.aab`), **Windows** (`.exe` / `.msi` / `.zip`), and **macOS** (`.dmg` / `.pkg` / `.zip`) with OS auto-detection, SHA-256 verification, install guides, and release history.
- **Browser Upload Studio (`upload.html`) + CLI Release Scripts**:
  - Upload builds up to 45 MB directly from your browser using a GitHub Personal Access Token (`repo` scope), or link large assets hosted on GitHub Releases / CDN.
  - Upload installers up to **2 GB** via `./scripts/upload-release.sh` (macOS/Linux/Termux) or `scripts/upload-release.ps1` (Windows). The website fetches live GitHub Releases automatically.
- **About & Complete Feature Directory (`#about`, `#features`, `#gallery`)**: Showcases all 6 typing engines, 30+ government exam presets, Typing Arcade, Online Anywhere & Lab rooms, English & Hindi Mangal Inscript support, Keymap Heatmap, 50-day streak calendar, 36 badges, PDF exports, and real app screenshots.
- **Ratings, Feedback & Live Message Box (`#community`)**: Synced bidirectionally with Typing Maestro's Firebase Realtime Database (`typing-maestro-antigem`) so feedback, star ratings, announcements, and replies appear both on the website and inside the app's Profile Page.
- **Official Privacy Policy (`privacy.html`)**: Full, store-ready privacy policy covering local SDL storage, Firebase Anonymous Auth, Online Test room data, optional feedback phone privacy, Android permissions (`INTERNET`, `ACCESS_NETWORK_STATE`, `VIBRATE`), retention, and deletion rights.

## Uploading Builds via CLI

```bash
chmod +x scripts/upload-release.sh
./scripts/upload-release.sh v1.0.0 \
  --android ~/AndroidProjects/TypingMaestro/dist/TypingMaestro-1.0-release.apk \
  --windows ./TypingMaestro-1.0-win64.exe \
  --mac ./TypingMaestro-1.0-macOS.dmg \
  --notes "Initial release for Android, Windows, and macOS"
```
