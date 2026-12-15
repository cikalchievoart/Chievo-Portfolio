# DESIGN SYSTEM & UI DIRECTION

## Design Read & Three Dials
Reading this as: **Personal engineering portfolio for technical recruiters, game studios, and industrial simulation clients, in a Tactile Studio & Technical Dossier style, dial ENERGY 2 / RHYTHM 3 / MOTION 1.**

- **Dial: ENERGY 2 / RHYTHM 3 / MOTION 1**
- **ENERGY 2 (Balanced)**: Confident studio presence driven by clear typographic scale, grounded surfaces, and crisp photography rather than neon glows or full-screen visual gimmicks.
- **RHYTHM 3 (Asymmetric / Varied)**: Every section shifts composition to match its content: editorial split Hero, featured lead + 2-col catalog Projects, domain-grouped Skills matrix, split sticky-rail Experience log, full-bleed Exhibition dossier, and asymmetric Contact brief.
- **MOTION 1 (Purposeful Transitions Only)**: Subtle hover/focus transitions, user-controlled image sliders, and keyboard-accessible modals. Zero endless loops (`animate-pulse`, `animate-ping`, background particle drift, or gradient shifts).

---

## 1. Visual Decisions & Purpose (R-31)
1. **Color Palette (Warm Studio Paper & Matte Graphite + Signal Vermilion)**:
   - *Light Base*: `#F6F4EF` (paper) with `#FFFFFF` cards and `#141619` ink.
   - *Dark Base*: `#111315` (matte graphite) with `#181B1F` cards and `#F3F2EE` off-white text.
   - *Single Deliberate Accent*: Signal Vermilion (`#B83B14` fill / `#A3320F` text in light; `#E85D2F` fill / `#F4784E` text in dark).
   - *Reason*: Replaces generic AI cyan/purple/indigo void gradients with a grounded hardware-workbench & studio-dossier palette that achieves >= 4.5:1 text contrast and >= 3:1 border contrast in both themes.
2. **Typography (`Poppins` + `JetBrains Mono`)**:
   - *Display & Body Copy*: `Poppins` (owner-specified brand font across headings and body text for geometric clarity and warmth).
   - *Metadata / Indices*: `JetBrains Mono` (owner-specified monospace font for factual indices, dates, durations, and image counts).
3. **Radius System (R-11)**:
   - Structural cards use `8px` (`rounded-lg`) with flat `1px` solid borders; buttons and inputs use `6px` (`rounded-md`); compact tags use `4px` (`rounded`). Pills (`rounded-full`) are avoided as a page-wide default.
4. **Glassmorphism & Elevation (R-10, R-12)**:
   - `backdrop-blur` is restricted strictly to modal overlays (2 surfaces max). Navigation bar and all content cards sit on solid, readable surfaces with zero ambient glow blobs.
5. **Accessibility & Human Guardrails (R-03, R-25, R-26, R-27, R-32, R-34, R-39, R-40)**:
   - All text pairs verified >= 4.5:1 (normal) and >= 3:1 (large) via `contrast-check.py`.
   - All interactive icon controls meet `44px x 44px` minimum touch target, base CSS enforces `cursor: pointer` / `not-allowed`, and `@media (prefers-reduced-motion: reduce)` disables non-essential motion.
   - High-contrast `:focus-visible` outlines on every interactive element, keyboard-triggerable lightboxes, `Escape` closing on all modals, and explicit empty states on filtered views.
   - Hero portrait includes `fetchpriority="high"` and intrinsic dimensions; all media elements define explicit dimensions.
6. **External Action Cues & Contact Verification (R-07, R-08, R-31)**:
   - `↗` arrow appears exclusively on external `target="_blank"` project links (`Open Project ↗`) to distinguish leaving the site from opening the in-page documentation modal.
   - Contact verification renders theme-matched SVG challenges (`#ECE8DF` / `#20242A` without graph-paper mesh lines) inside a flat form row without nested box wrappers.
