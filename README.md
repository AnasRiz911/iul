<div align="center">

<img src="docs/logo.png" width="112" alt="IUL Mobile logo">

# IUL Mobile

**A calmer, faster, Material 3 Expressive way to use the Integral University online portal.**
Android app · Browser extension · Free and open source

[![Latest release](https://img.shields.io/github/v/release/AnasRiz911/iul?display_name=tag&sort=semver&style=for-the-badge&color=146C53)](https://github.com/AnasRiz911/iul/releases/latest)
[![Build](https://img.shields.io/github/actions/workflow/status/AnasRiz911/iul/release.yml?style=for-the-badge&label=build)](https://github.com/AnasRiz911/iul/actions/workflows/release.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-7B5800?style=for-the-badge)](LICENSE)
![Android 10+](https://img.shields.io/badge/android-10%2B-146C53?style=for-the-badge)

[**Download the app**](https://github.com/AnasRiz911/iul/releases/latest/download/IUL-Mobile.apk) ·
[**Get the extension**](https://github.com/AnasRiz911/iul/releases/latest/download/iul-extension.zip) ·
[Portal: iulonline.in](https://iulonline.in) · [University: iul.ac.in](https://www.iul.ac.in)

<img src="docs/banner.png" alt="IUL Mobile screenshots: sign-in, home, forum chat, About and offline screens" width="100%">

</div>

> **About this project.** IUL Mobile is the official release channel of a **fan-made** project for students of Integral University. It is **not** a product of, and is not affiliated with, endorsed by or sponsored by Integral University. The portal itself lives at [iulonline.in](https://iulonline.in) and is run by the university. See [Legal](#legal-and-contact).

## What you get

| | |
|---|---|
| **Material 3 Expressive design** | Springy motion, expressive shapes, tonal colour, and automatic light and dark themes that follow your phone. |
| **Sign-in like a modern app** | A clean welcome screen, one-tap **Quick login** (encrypted with Android Keystore, unlocked by your screen lock), password eye and CAPTCHA built in. |
| **Home that gets to the point** | Pending-assignment count, shortcuts, latest attachments, and **Show full dashboard** when you need the original page. |
| **Forum as a conversation** | Questions and replies read like a chat, with quick replies, swipe-to-reply quotes, live new-reply updates and a pinned question. |
| **Fast dock and search** | A solid Material dock, one search that looks through pages, courses, notices and files. |
| **Automatic OTP** | When the portal waits for a code the app fills it in: from the incoming SMS (if Android allows it), or just copy the code from your SMS and come back. It only listens while an OTP box is on screen. |
| **My Learning, rebuilt** | Subjects, session videos you can play in the app, assignments, announcements and every unit of every subject as clean Material cards. The old side menu now lives in the dock. |
| **Light, Dark or Auto** | A theme switch in the top bar, remembered between visits, plus a desktop layout with a navigation rail, wide search and a split-screen sign-in. |
| **PDF reader** | Course PDFs open in a full-screen reader with Back, page counter, zoom, tap-to-hide controls and Download, even when the course page itself blocks full screen or saving. |
| **Any page, with a back bar** | Pages outside the portal get a browser-style bar with Back, the address and a menu (reload, copy, open in browser, share). |
| **Works on bad networks** | Styles, scripts and fonts are cached on the phone for quick opens, and a friendly offline page retries by itself when you reconnect. |
| **Updates itself** | New builds appear as soon as they are pushed to GitHub (see [Auto-update](#auto-update)). |

## Install

### Android app

1. On your phone, open **[IUL-Mobile.apk](https://github.com/AnasRiz911/iul/releases/latest/download/IUL-Mobile.apk)** (or any release on the [Releases page](https://github.com/AnasRiz911/iul/releases)).
2. When Android asks, allow your browser to **install unknown apps** (Settings → Apps → your browser → Install unknown apps).
3. Open the downloaded file and tap **Install**. You can turn the permission off again afterwards.
4. Open **IUL Mobile** and sign in. Optional: tap **Quick login → Save login** to sign in with your screen lock next time.

Requires Android 10 or newer. Upgrading keeps your data because every build is signed with the same key.

### Browser extension (Chrome, Edge, Brave, Opera on a computer)

1. Download **[iul-extension.zip](https://github.com/AnasRiz911/iul/releases/latest/download/iul-extension.zip)** and unzip it into a folder you will keep.
2. Open `chrome://extensions` (or `edge://extensions`) and switch on **Developer mode**.
3. Click **Load unpacked** and choose the unzipped folder.
4. Visit [iulonline.in](https://iulonline.in) and sign in as usual. The page now uses the new design on narrow windows.

Use **More → Use the original site design** to switch back at any time. Chrome on Android cannot load extensions, so use the app there.

## Auto-update

Every push to `main` is built by GitHub Actions, numbered automatically and published as a release.

- **App:** checks for a new release when opened (at most every 6 hours) and offers **Update now**. The file is downloaded over HTTPS, verified by its SHA-256 fingerprint, and Android installs it only if the signature matches the installed app. You can also use **More → About → Check for updates**.
- **Extension:** Chrome does not allow unpacked extensions to replace themselves, so the extension checks once a day and shows an **Extension vX is ready** card in **More**. Download, unzip over the old folder and press reload on `chrome://extensions`.
- **Fallbacks:** only the latest build and the two before it are kept on GitHub, and `version.json` lists those two for a manual rollback.

## Versions

Version numbers are worked out from commit messages ([Conventional Commits](https://www.conventionalcommits.org/)) by [`scripts/version.py`](scripts/version.py):

| Commit | Bump | Example |
|---|---|---|
| `feat!:` or `BREAKING CHANGE` | major | 8.2.1 → 9.0.0 |
| `feat:` | minor | 8.2.1 → 8.3.0 |
| `fix:`, `perf:`, `refactor:`, anything else | patch | 8.2.1 → 8.2.2 |

`versionCode = major × 1,000,000 + minor × 10,000 + patch × 100 (+ re-run)`, so each build installs as an upgrade. The app's **About** page shows the version, CI build number and commit.

## Build from source

```bash
# Debian/Ubuntu
sudo apt-get install aapt dalvik-exchange apksigner zipalign libandroid-23-java default-jdk-headless
VERSION_NAME=8.0.0 VERSION_CODE=8000000 bash app/build.sh      # -> app/out/IUL-Mobile.apk (debug-signed)
bash scripts/package-extension.sh 8.0.0 1 iul-extension.zip      # -> browser extension zip
```

```
app/         Android app (Java, no libraries), offline page, build script
extension/   Browser extension and the web layer that the app also uses
scripts/     Versioning, packaging and release helpers
.github/     The workflow that builds, numbers and publishes every push
```

The look and behaviour live in [`extension/style.css`](extension/style.css) and [`extension/content.js`](extension/content.js); the app bundles the same two files, so there is one source of truth.

To publish your own builds, add the secrets `KEYSTORE_B64` (base64 of a PKCS12 keystore with alias `iul`) and `KS_PASS` to your fork.

## Privacy and security

- The extension runs only on `iulonline.in` and sends nothing anywhere except its daily check of this repository's release page.
- The app talks to the portal, to GitHub for updates, and nothing else. Quick login is encrypted with a key in Android Keystore that needs your screen lock.
- OTP reading uses the SMS permission only while an OTP box is on screen, keeps nothing and sends nothing.
- Cached files are only public styles, scripts, fonts and pictures. Pages with your data are never cached by the app.
- Found a vulnerability? See [SECURITY.md](SECURITY.md).

## Legal and contact

IUL Mobile is a **fan-based, community project**, released as the project's official app and official browser extension. It is **not** an official product of Integral University. Integral University, its name and logo belong to their owners and are used only to say what this project works with. The app does not change the university's website for anyone else and does not read or share student data.

- **Source code:** <https://github.com/AnasRiz911/iul>
- **Legal enquiries:** [anasrizz@proton.me](mailto:anasrizz@proton.me), answered on business days (Mon–Fri, 10:00–18:00 IST).
- **Bugs and ideas:** [open an issue](https://github.com/AnasRiz911/iul/issues/new/choose).

## License

Free to use, change and share under the [MIT License](LICENSE). Pull requests are welcome, see [CONTRIBUTING.md](CONTRIBUTING.md).

<div align="center">

Made with care by **[@AnasRiz911](https://github.com/AnasRiz911)** for Integral University students.

</div>
