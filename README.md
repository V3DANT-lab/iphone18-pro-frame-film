# iPhone 18 Pro — Frame Film

> A frame-accurate, scroll-driven iPhone 18 Pro concept experience built around a 638-frame product film.

**Live experience:** [https://iphone18pro-5zmz4pw3.manus.space](https://iphone18pro-5zmz4pw3.manus.space)

## Overview

The site maps native scroll position directly to the corresponding product frame on a sticky HTML canvas. The sequence is packaged as high-fidelity WebP sprite sheets, preserving the supplied source-frame dimensions while minimizing individual network requests. Transparent telemetry, calibrated annotations, and a live frame ruler remain synchronized with the frame actually rendered to canvas.

## Technical Notes

| Area | Implementation |
| --- | --- |
| Frame film | 638-frame image sequence rendered through a sticky canvas |
| Scroll sync | Passive scroll listener with a single `requestAnimationFrame` draw loop |
| Asset delivery | Source-resolution 1024 × 576 WebP sprite cells |
| Rendering | Cover-fit canvas drawing, high-quality smoothing, and a device-pixel-ratio cap of 2 |
| Interface | Transparent text and telemetry overlays only |

## Run Locally

```bash
pnpm install
pnpm dev
```

## Author

**Vedu**

---

This is a concept product experience and is not affiliated with Apple Inc.
