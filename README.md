# 3D Viewer
Offline-first Android GLB model viewer.

## Included in the initial build
- Open local GLB files through Android's file picker (up to 200 MB).
- Rotate, zoom and pan with touch gestures.
- Automatic model framing and reset view.
- Optional auto-rotation.
- Show model dimensions and file size.
- Save a screenshot.
- Change between three background colors.
- Three.js is bundled inside the APK, so rendering a local model does not need internet.

## Build and download
A GitHub Actions workflow builds a debug APK on pushes to `main`, and can also be started manually. Open the repository's **Actions** tab, choose the latest **Build Android APK** run, and download the `3D-Viewer-debug-apk` artifact.

This is an early foundation version. Android share-sheet import, Persian/English switching, recent models, named camera views, ground/grid, and advanced lighting/material controls are not included yet.
