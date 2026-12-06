# SpectraQual — RGB Image Analysis Dashboard (KIE4032 HCI)

## Run and deploy
All files should remain together in one folder. Run `python -m http.server 8000` and open `http://localhost:8000`, or open `index.html` in a modern browser. To publish, deploy the folder to GitHub Pages or Netlify. A public working URL is still required for assessment.

Demo sign-in: `demo@spectraqual.test` / `Demo123!`. This is demonstration-only login, not secure authentication. The visual design and Home landing page are retained from the supplied website. `spectral-hero.jpg` is only a decorative illustration.

## Interactive features
1. **Image upload:** PNG/JPEG/WebP, up to 8 MB. Browser decodes and processes the pixels locally; a built-in synthetic RGB colour test chart is available to make tests reproducible.
2. **ROI selection:** drag a rectangle on the image; use the whole-image reset button. Two general-position preset ROI buttons work on every uploaded image without precision pointer dragging.
3. **RGB analysis:** automatically computes actual region-level red, green and blue channel means and standard deviations, plus a simple luminance approximation. Live bars, numbers, status messages and CSV export update when the selected ROI changes.
4. **Image effects:** Grayscale, Sepia, High contrast, and optional Sharpen edges. The selection stays fixed while the output RGB statistics are recalculated from processed pixels.
5. **Rule-based chatbot:** responds to relevant questions about RGB channels, ROI, the highest channel in the *current* analysis, file privacy, and the distinction between RGB and hyperspectral. No remote AI API is represented as working.

Other interactions: navigation, form validation, explicit workspace reset, download CSV, example data loading, and explanatory pages.

## Scientific and ethical caveat
This is **RGB image colour-channel analysis**, not calibrated spectral reflectance or hyperspectral imaging. RGB values (0–255) cannot reveal a continuous wavelength-specific spectrum. Lighting, white balance, gamma, camera processing, compression, and shadows affect the readings. The simple luminance formula is only a displayed RGB approximation, not physically calibrated luminance. The sample image is a synthetic RGB test chart. No uploaded image is sent to a server. Do not draw plant-health or material-composition conclusions.

## Proposed predefined HCI evaluation tasks
**T1 — Image import.** Starting condition: logged-in user on the Image Workspace, no image loaded. Goal: load the built-in sample image. Actions: use the “Load sample image” control. Correct outcome: sample visible, image ready status, RGB metrics populated. Success criterion: participant achieves this without guidance in the allotted test period.

**T2 — Select and analyse a region.** Starting condition: sample image loaded, whole-image selected. Goal: select the centre 30% of the example image and identify the strongest RGB channel. Actions: press “Select centre region,” inspect channel bars and summary. Correct outcome: ROI changes to the central 30% and **Green** is reported as highest. Success criterion: selects the intended region and correctly identifies Green without guidance.

**T3 — Understand measurement limits.** Starting condition: sample loaded, chat assistant visible. Goal: determine whether the RGB values constitute a calibrated hyperspectral reflectance spectrum. Actions: ask “Is this hyperspectral?” (typed or preset question) and interpret reply. Correct outcome: reports **No**, distinguishes three broad RGB colour channels from continuous calibrated wavelength spectra. Success criterion: user provides correct answer without guidance.

Optional T4: Keep the same ROI, apply Sepia, observe the updated mean R/G/B values, then use Reset effects. Confirm the original values return. Export CSV and verify filter/sharpen settings are included.

**Important:** Define and freeze task wording/criteria *before* real participant testing. Test with at least five representative participants where feasible; record anonymised pass/fail, completion time, predefined errors, satisfaction survey (e.g. SUS), and accessibility inspection observations. Never fabricate results. The rubric asks for evidence, interpretation and at least three specific design improvements; implement one improvement where possible.

## Visibility of system status and other HCI principles
- Visible text for loading, ready state, rejected image, image dimensions, ROI position/size/pixel count, recalculated statistics, exported CSV and chatbot response.
- Error prevention: file type and 8 MB size validation; empty form handling; disabled region controls before an image exists; clear full-image and workspace reset.
- User control: select a new ROI at any time, return to whole-image analysis, change image, reset.
- Readable values with channel labels, explicit `0–255` units, text plus colour rather than colour alone, keyboard-operable input/buttons and visible focus styles.
- Desktop/mobile responsive layout. Drag selection is pointer-based; accessible preset/full-image buttons are provided for any image. A broader accessibility audit is required before claiming WCAG 2.2 compliance.

## Known limitations
- The assistant is a deterministic, deliberately limited FAQ, **not** an LLM. It cannot answer arbitrary scientific questions.
- User-defined rectangular selection uses pointer dragging; there is currently no keyboard-only fine-grained ROI positioning; general region presets are accessible with a keyboard.
- Only within-image RGB comparison is supported; no sensor calibration, actual spectroscopy, segmentation, saved accounts, or cloud storage.
- Files bigger than 1200 px on their longest side are downscaled for performance. CSV values are computed from this browser representation.
- The project has not yet been publicly hosted or evaluated with real participants.


## Update: general ROI and image processing
- ROI presets **Use full image**, **Select centre region** (middle 30% of image), and **Select top-left region** (upper-left 25%) work on every uploaded image; drag ROI remains supported. Presets select positions, not object classes.
- Effects: original, grayscale, sepia, high contrast. Optional 3x3 edge sharpening. Effects are calculated from original pixels (no cumulative filter degradation). The image, RGB mean/SD, luminance proxy, chatbot results and exported CSV all use the processed pixels.
- Change the filter or sharpening without changing the ROI to compare RGB values under image transformations. These results are not calibrated spectral measurements; any filter-induced difference is a digital pixel transformation.
- Export includes effect settings. Reset effects restores original image pixels; Reset workspace removes the image and selection.
- For evaluation: T1 upload any image and select centre ROI; T2 compare red/green/blue means before/after sepia with ROI unchanged; T3 use chatbot to identify current highest channel and filter. Record completion time, errors and success for actual participants.

## v3 — At-a-glance workspace & assistant (15 November 2026)
- Signed-in accounts display a generic circular silhouette avatar (no external service, no personal photo upload) with the session display name directly beneath it. Sign Out remains next to the profile.
- Image preview with ROI selection is alongside the effect controls and results on desktop. On narrow screens these sections stack to prevent horizontal overflow; each result updates from the same image/ROI processing logic as v2.
- A floating bottom-right **Ask about results** control opens the existing rule-based FAQ in a dismissible panel. Close with ×, Escape, or the launcher. The chat is not a generative AI service.
- Processing feedback, pixel selection status, reset actions, and CSV export are unchanged. RGB values still describe processed colour intensity, not wavelength-specific reflectance.
- Suggested usability task: with the same image and ROI, change colour filter and report the highest mean RGB channel while keeping the preview and the numeric results in view. Record completion time and errors with actual participants.


## v4 Apple-inspired interface polish
- Builds on the v3 functional HTML/JS without altering image processing, ROI calculations, filter behaviour, chat responses, or authentication.
- Updated controls, typography, surface treatment, profile avatar, live status styling and desktop workspace spacing.
- Enhanced focus outlines, disabled states, hover/press feedback, mobile reflow, reduced-motion and reduced-transparency support.
- Visual language informed by Apple HIG principles and the previously established macOS styling; not a claim of official Apple endorsement, HIG certification, or WCAG conformance.
- Before submitting, test image upload, ROI interaction, filtering, chat accessibility, and responsiveness in a real browser, then conduct usability tests with participants.

## v5 — Viewport-responsive workspace (15 Nov 2026)
- The Image Workspace is responsive to viewport width **and height**. At standard desktop widths (900px+), preview, effects, and results are presented side by side in one compact work area; the preview canvas is height-limited using dynamic viewport units.
- The upload strip and explanatory status messages are condensed, while status remains visible. Four RGB metric tiles use a single row when horizontal space allows.
- On tablets and phones, panes stack to preserve readable and operable controls. A single-screen view cannot be guaranteed on every mobile, low-height window, high browser zoom level, or with unusually long user-generated status text; scrolling remains available as an accessible fallback.
- Features, ROI pointer mapping, source image and data calculations are unchanged.
- Static validation: JavaScript syntax and CSS parse check; automated Chromium browser access in this environment returned ERR_BLOCKED_BY_ADMINISTRATOR. Check the page at normal 100% zoom on the assessment device before submission.

## v8 — Simplified navigation (6 Dec 2026)
- Top navigation reduced from eight items plus a dropdown to four: **Home · Workspace · Guide · About**, with Sign In / Sign Up on the right.
- **Guide** merges the former Overview, RGB Guide and Interpretation pages (how it works → what is measured → reading the chart → limits). **About** merges the former About and Session Information (privacy) pages. Each has "jump to" buttons for its sections.
- Only the Workspace requires a demo session; Guide and About can be read without signing in. Old links (`#dashboard`, `#qualification`, `#history`) redirect to the merged pages.
- All Workspace functions are unchanged: upload, region selection, filters, sharpening, RGB analysis, rule-based assistant and CSV export.
- Visual style: Home-page typography on every page, soft ambient RGB background, frosted-glass cards.

## v9 — RGB colour test chart sample (6 Dec 2026)
- "Load sample image" now draws a 720 × 450 RGB test chart instead of the leaf illustration: pure Red, Yellow, Blue, Magenta, Green, Cyan patches; Black, Mid gray (128) and White; a hue spectrum strip and a 0→255 gray ramp. Each patch is labelled with its exact RGB values.
- Presets land on clean patches: **Select centre region** → pure green (R 0, G 255, B 0, SD 0); **Select top-left region** → pure red (R 255, G 0, B 0, SD 0). T2 ("Green is highest") remains valid.
- Assistant expanded to a scored offline knowledge base (assistant.js) that also answers from live analysis values; product-style footer with contacts; initials-based account menu.

## v10 — Final polish (6 Dec 2026)
- Footer lists the development team: Tong Li Qiu (23058518@siswa.um.edu.my), Zhang Shi Hao (22095739@siswa.um.edu.my), Canyang Guo (22085592@siswa.um.edu.my); supervisor Assoc. Prof. Ir. Dr. Norrima binti Mokhtar (norrimamokhtar@um.edu.my, UM Expert profile link).
- Assistant panel: header blurb removed, larger conversation area and input; privacy note shown under the input. Answers report tied channels correctly (e.g. pure green → "red and blue are tied lowest").
- Final automated browser test (headless Chrome against `python -m http.server 8000`): 63/63 checks passed — navigation and old-link redirects, sign-in/sign-up/sign-out, real JPEG upload and unsupported-file rejection, presets, drag selection, all filters, sharpen, reset, assistant, CSV export, footer links, mobile layout (390 px) and no JavaScript errors. This is not a substitute for testing with real participants.
