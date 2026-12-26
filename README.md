# MathBoard Studio

Version 1.1.0 adds a smooth quadratic-curve pen (S) with adjustable steadiness, original SVG tool artwork with visible labels, a two-row mobile toolbar, and a light/dark switch. Dark mode uses a true black canvas and exports black backgrounds in every format. The default remains light/white. The theme is saved in projects and autosave; old projects open in light mode. Transparency is independent. Theme switching preserves existing artwork colors; the default ink switches between dark and white for new strokes.

Current release files are in `dist/1.1.0/`. Markdown and LaTeX rendering are not implemented in this release.

A local-first whiteboard, rebuilt from the product concept in `legacy`. The legacy extension remains untouched; the new scene engine and UI are independent implementations.

## Run

Requires Node.js 22 or newer for development. End users do not need Node.js.

```sh
npm ci
npm run dev
# http://127.0.0.1:4173
npm start
```

`website/` is the complete static website: upload its contents to any static host. No backend, API keys, CDN scripts, accounts, analytics, or fonts downloaded from third parties. For durable browser storage, use a consistent HTTPS origin. Opening `index.html` directly also works, but browser storage behavior for file URLs varies.

## Features

- Smooth pen with adjustable stabilization, pressure-sensitive pen, pencil, translucent highlighter, and whole-object eraser.
- Rectangles, ellipses, lines, arrows, multiline Unicode text.
- Image import, clipboard paste and drag/drop (PNG, JPEG, WebP, GIF; GIF imports its first frame). Images are normalized to PNG, capped at 2400 pixels on the long edge.
- Select and drag objects; resize images, text, rectangles and ellipses with the bottom-right handle. Images preserve aspect ratio.
- Zoom 10–800%, pointer-centered wheel zoom, hand/Space pan, fit drawing, two-finger pan/zoom.
- Presets, hex and RGB input, stroke size and opacity.
- Undo/redo, IndexedDB autosave, portable `.mathboard` project files.
- PNG, JPG, JPEG, SVG and one-page PDF export of the full drawing. White background by default, black in dark mode; explicitly disable it for transparent PNG/SVG. JPEG/PDF use the selected light/dark paper color. Dot grid is never exported.
- Responsive desktop, phone and tablet interface; mobile settings open with the gear.

## Keys

S smooth pen · V select · H hand · P pen · B pencil · M highlighter · E object eraser · R rectangle · O ellipse · L line · A arrow · T text. Hold Space to pan, Shift to constrain shapes, Delete to remove selection. Ctrl/Cmd+Z undo, Ctrl/Cmd+Shift+Z or Ctrl+Y redo, Ctrl/Cmd+S save a project.

## Build and verify

```sh
npm test
npm run build:win
npm run build:arm64
npm run build:installer
npm run test:desktop
npm run test:portable
```

Tests use an installed Google Chrome. Raw build output goes into `release/`. Run `scripts/package-release.ps1` to collect only public distribution files in `dist/`, including the zipped website and SHA-256 checksums. Each architecture has its own self-contained portable EXE; no installed Electron or Node runtime is required. Portable Electron extracts its runtime temporarily when launched and saves user drawings in the normal application data directory. It is not a zero-extraction native binary.

Only `website/`, the Electron entry point and sanitized package metadata are included in the application. `legacy`, source history, tests, local drawings and developer paths are excluded.

See [publishing guide](PUBLISHING.md), [privacy](website/PRIVACY.md), and [verification notes](VERIFICATION.md).

## Practical limits

This is a single-user offline whiteboard, not a collaborative Miro service. No realtime collaboration, cloud sync, accounts, layers panel or infinite history. Undo keeps up to 60 snapshots in memory; large image-heavy projects can use substantial RAM. Imported projects are limited to 60 MB, 10,000 objects and 150,000 pen points. Raster export is limited to 8192 pixels per side / 24 megapixels, automatically reducing resolution to avoid oversized allocations. PDF embeds a raster image; SVG retains strokes, shapes and text with embedded bitmap images. Text uses the system font and can differ slightly across devices. Autosave is device/origin-specific and is not a backup: save project files for long-term storage.

The original extension and its original license are preserved inside `legacy/`. They are not distributed in the new application. Decide the license for this new implementation before distributing its source; package metadata currently marks the source as unlicensed.
