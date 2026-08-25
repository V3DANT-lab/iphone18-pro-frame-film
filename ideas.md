# iPhone 18 Pro — Design Direction

## Three possible approaches

| Theme Name | Very Brief Intro | Probability |
| --- | --- | --- |
| Obsidian Precision | A cinematographic black-on-black product stage where light reveals form, precision, and motion. It makes the supplied frame sequence feel like the central product film rather than a background. | 0.07 |
| Gallery Machined | An editorial technology gallery built from vast margins, fine technical annotation, and cool metallic materials. The tone is quiet, laboratory-like, and architectural. | 0.03 |
| Signal Horizon | A midnight interface where celestial navigation, satellite paths, and connectivity create a subtly luminous spatial narrative. It is more atmospheric and exploratory than a traditional product page. | 0.09 |

## Chosen approach: Obsidian Precision

### Design Movement

**Contemporary industrial minimalism** with the cinematic restraint of a product launch film. Every detail should reinforce a sense of engineered calm: severe black, purposeful light, and large-scale type that enters and leaves like a title sequence.

### Core Principles

1. **The product is the interface.** The frame sequence dominates the visual hierarchy; text appears as calibrated annotation instead of competing illustration.
2. **Contrast is an instrument.** Near-black surfaces, crisp white type, and one high-chroma blue signal color create deliberate hierarchy with no decorative noise.
3. **Motion is narrative.** Scroll progression advances the product film, revealing precise technical copy at specific points rather than treating animation as ornament.
4. **Control earns attention.** Fine rules, restrained data marks, and measured spacing lend the feature storytelling the clarity of an engineering instrument panel.

### Color Philosophy

The page begins in pure **#000000** so the supplied visual frames feel suspended in a controlled, theatrical void. White typography is reserved for primary statements, while neutral graphite handles specification language. A focused cobalt blue, **#0A84FF**, acts as the ownable signal color for active states, technical data, and selected controls—like a transmission indicator, not a gradient decoration.

### Layout Paradigm

Use a **fixed film stage with an asymmetric annotation rail**. The sticky canvas occupies the full viewport while the scrolling document acts as a timeline. Copy enters from alternating left and right rails at predetermined narrative thresholds; a fine vertical progress track creates continuous orientation without a conventional centered grid.

### Signature Elements

1. **Frame ruler:** a vertical 68-step progress line with a prominent current-frame marker.
2. **Calibration cards:** hairline-bordered black glass panels with small uppercase labels and compact technical metrics.
3. **Optical aperture dial:** an interactive radial control that mirrors the camera’s manual aperture concept.

### Interaction Philosophy

Interactions should feel **mechanical and immediate**. Scroll updates visual state through requestAnimationFrame, pointer controls shift only essential camera variables, and hover states are brief, high-contrast confirmations. Reduced-motion preferences receive a clear static fallback frame and readable content without animated transitions.

### Animation

Canvas updates must be batched through `requestAnimationFrame` and draw only the current decoded image. Copy transitions use opacity plus a short 12–20px translate—never bouncy motion. The progress marker moves continuously with scroll. UI controls use 140–180ms `cubic-bezier(0.23, 1, 0.32, 1)` transitions and a `scale(0.97)` press state. Respect `prefers-reduced-motion` by removing non-essential transforms and choosing a stable poster frame.

### Typography System

Use the **-apple-system / BlinkMacSystemFont** stack for native Apple-adjacent precision. Headlines use a heavy system weight with tight tracking and display-scale size; metric values use a compact monospaced stack for instrumentation contrast; labels use 11px uppercase letterspaced system text. Never use Inter.

### Brand Essence

**iPhone 18 Pro is an imagined flagship for people who expect the device in their hand to disappear behind what it lets them do.**

Personality: **precise, cinematic, assured**.

### Brand Voice

Headlines are short, declarative, and confident. CTAs and microcopy sound like technical direction instead of marketing filler.

> “Built on the smallest architecture. Made for the biggest ideas.”

> “Open the aperture. Control the moment.”

### Wordmark & Logo

The mark is a **split platinum capsule**: two close, vertically rounded forms separated by a narrow beam of cobalt, echoing the reduced Dynamic Island and precision optical alignment. It is used without text in the navigation and as the favicon.

### Signature Brand Color

**Signal Cobalt — #0A84FF**

## Asset Findings

The supplied production sequence contains **638 JPEG images** at 1024 × 576. The rebuilt experience packages every image into compact WebP sprite sheets so direct scroll-to-frame playback stays responsive. Text overlays occupy protected edges and calibration rails rather than the product center.

## Style Decisions

- The scroll narrative never leaves the visitor with an uncalibrated void: the product film is accompanied by a frame ruler, sequence telemetry, or technical annotation throughout the sticky stage.
- The split capsule mark is the primary identity signal in navigation and is reinforced by a cobalt beam, with the product name retained as supporting text only.
- Signal Cobalt appears as active instrumentation only: progress, selected controls, measured data, and significant state changes. It is not used as ambient decoration.
- The fixed film stage retains sequence and sensor calibration at both viewport edges; later native chapters reuse its rail, marker, and mechanical-aperture language rather than becoming generic editorial sections.
- The split platinum capsule and cobalt beam lead navigation and signpost the system as an ownable concept identity.
