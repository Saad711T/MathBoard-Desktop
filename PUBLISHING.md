# Distribution and release guide

Current build: **1.1.0**. Its curated distribution files are in `dist/1.1.0/`; earlier files are retained separately. Use the versioned folder for the latest website, portable executables, installer and checksums.

## Direct download / itch.io

The `dist/` folder collects public distribution files and SHA-256 checksums. Upload `MathBoard-Studio-1.0.0-x64.exe` for Intel/AMD 64-bit Windows. Offer ARM64 as a separate download after testing on actual hardware. The `-Setup.exe` artifact is a separate per-user installer built with NSIS; its lifecycle still needs clean-VM testing. Do not upload the repository, build logs, `legacy`, developer configuration or unpacked working directory. A portable EXE includes its runtime and does not require installation or administrator permissions.

The current artifacts are **unsigned**. A portable file is not a Microsoft Store submission package. Unsigned binaries can trigger Windows reputation warnings; the build does not bypass SmartScreen, Defender or operating system policy. Code signing requires a real publisher identity and signing credentials, which are deliberately absent from the project.

Supported target: modern Windows 10/11, x64 or ARM64 as labeled. No claim of Windows 7/8, 32-bit Windows or universal compatibility. Test on clean machines and actual ARM hardware before advertising support. Check the relevant Electron release's OS requirements before upgrading it.

## Microsoft Store

Choose the submission path with your Partner Center account before creating the final store artifact:

1. MSIX: reserve the app name and obtain Package Identity Name and Publisher identity from Partner Center. Package the app with those actual values and run the Windows App Certification Kit. Store submission signs MSIX through Microsoft's process.
2. EXE/MSI: provide a proper installer supporting silent installation, stable HTTPS download URL and the required trusted digital signatures for the installer and included PE files. The NSIS installer built here supports `/S`, but remains unsigned; enable signing in the build configuration and configure your certificate before this submission path. The portable executable is not a store installer.

Do not invent publisher IDs or include certificates/private keys in source. Store listing, age rating, screenshots, privacy policy URL, support details and certification still require your account. No store submission or hosting deployment has been performed.

Official requirements checked for this work:
- https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msi/app-package-requirements
- https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/package-version-numbering?pivots=store-installer-msix

## Website

Deploy only `website/` on HTTPS static hosting. Serve `.js` as JavaScript and `.svg` as image/svg+xml. No server-side code is required. Keep the CSP in `index.html`. Local storage is isolated per host/domain. The app has no service worker: a fresh visit to the hosted site needs connectivity; use the desktop app or downloaded website folder for fully offline startup.

## Release checks

- Run `npm ci`, `npm test`, and dependency audit; inspect findings in build tooling separately from shipped runtime dependencies.
- Build on a clean Windows machine. Review `release/win-unpacked/resources/app.asar` contents; only whitelisted app files should be present.
- Exercise launch, pen input, image import, reopen project, each export format and app exit on intended devices.
- Sign final distribution artifacts where required, then calculate SHA-256 checksums on the signed files.
- Publish the exact tested files, accurate requirements, privacy policy and support information.

Rebuilding changes checksums. Development logs may contain local paths: never publish them.
