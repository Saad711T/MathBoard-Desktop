# Verification record — 22 October 2026

## Version 1.1.0

10 automated tests pass, including smooth quadratic SVG paths, SVG tool icons, dark-mode persistence, legacy-project compatibility, black corner pixels in PNG/JPG/JPEG and the embedded PDF image, black SVG background, and transparent PNG/SVG. Existing editing, resizing, persistence and touch tests remain covered. The new UI was reviewed at desktop and phone sizes. The x64 portable smoke check additionally verifies dark mode, visible white default ink and all 13 tool icons. No ARM64 hardware testing is claimed. Markdown/LaTeX are not part of this release.

## Baseline checks (1.0.0)

- JavaScript syntax checks passed.
- Five automated Chrome test scenarios passed: actual multipoint drawing; undo/redo; zoom; IndexedDB persistence; editable project save/open; all five export formats; white and transparent SVG backgrounds; image import, proportional resizing and deletion; Unicode text escaping; rejection of remote image references in projects; phone and tablet layouts; touch strokes and two-finger zoom.
- Two additional core tests passed: single-point marker SVG output and oversized stroke rejection; exact PDF cross-reference object offsets. Total: **7 passing automated tests**.
- Desktop (1440×960), phone (390×844), and tablet (820×1180) screenshots were captured and visually inspected.
- The packaged Windows x64 application launched and drew successfully. Runtime checks confirmed renderer `require` is unavailable, context isolation and sandbox are enabled, and Node integration is disabled.
- The standalone portable x64 EXE was separately launched and successfully exercised through its renderer.
- Application archive whitelist inspected: app entry point, static website and generic package metadata only. No legacy content, developer dependencies, local username, developer home path, saved boards, keys or Git history included.

## Security scope

The renderer uses CSP, sandboxing, context isolation and no Node integration. New windows and navigation are blocked; HTTP(S)/WebSocket requests and permission requests are denied in the desktop application. Imported projects are validated; SVG/XML text is escaped; imported images become embedded local PNG data. No runtime npm dependencies or remote assets are used.

The production npm audit reports **0 vulnerabilities**. The complete development dependency audit reports **8 moderate findings**, all in electron-builder's transitive downloader/logging dependency chain (`sprintf-js` through `roarr` / `global-agent`). They are not included in the shipped app. A suggested older builder version introduced high/critical findings and was rejected; the project retains electron-builder 26.15.3. This audit is a point-in-time dependency check, not a penetration test or a guarantee of universal safety.

## Remaining external validation

- ARM64 is cross-built; it has not been executed on physical ARM64 hardware.
- Phone/tablet tests use Chrome device emulation and touch events. Real iOS Safari, Android devices, Apple Pencil/Surface stylus pressure and palm rejection need physical-device testing.
- No clean Windows 10 VM matrix, accessibility audit, stress testing of very large boards, or independent security audit has been completed.
- The installer is built but has not been installed/uninstalled on the user's machine. Test installer lifecycle on a clean VM before release.
- EXEs are unsigned. No signing certificate, publisher account, Store identity or certification has been supplied. Microsoft Store submission is not complete.
- PDF is one raster-backed page; PNG/JPEG exports are bounded for memory use. SVG is vector for drawing elements, raster for inserted images.
- The app is single-user and local-first. Browser/device data clearing removes autosave; project exports are the durable backup.

Use the scripts in `package.json` to reproduce checks. Browser tests require an installed Google Chrome. Packaging and native application tests require Windows and may need network access for Electron/build tool downloads.
