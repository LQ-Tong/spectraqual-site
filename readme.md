# AugmentLab: Interactive Image Exploration & Augmentation Dashboard for Concrete Walls

KIE4032 Human–Computer Interaction

Open **index.html** in current Chrome or Edge. Keep the files together. No account, build step, external API, Python runtime or server is needed to use the dashboard. For a hosted demo, publish the repository root as a static site. The relative asset paths also work on GitHub Pages under a repository subpath.

## Try the workflow

1. Choose Cracked in Overview. Explorer supports search by filename, sorting by mean luminance or pixel standard deviation, random inspection and selection across pages (up to 25 images).
2. Open any tile in Studio. Reset, then set rotation to 15° and brightness to 20%. Use the arrow keys for precise increments. Download preview exports the adjusted PNG. In Variants mode it exports the first example. Presets are held for the current page session.
3. Open Results. Choose a single image, a selection, or balance the cracked class. Review the projection before generating. With a 50% target, the demo needs 144 new images to reach 197 per class. Other targets round the number of additions up to the next whole image.
4. Generate the batch. Review examples and brightness distributions. The ZIP includes original JPEGs, transformed PNGs, JSON with actual per-image parameters, statistics, attribution and Python replay. Changes to the recipe invalidate previous generation. Export before leaving the page.

**Ask for help**, at the bottom right of every page, opens a small help assistant. It matches words in a question to a fixed list of answers in index.html and links to the right page. It uses no AI model or network request, and it does not state dataset results, so that it can stay on during usability tests.

## Data and limitations

The demo is a deterministic stratified sample (53 cracked and 197 non-cracked) of 18,138 wall patches. The six overview thumbnails illustrate both classes and do not reflect their proportions. Brightness uses mean 8-bit grayscale intensity. Histograms bin one mean per image. Batch histograms include repeated sources so both sides have equal counts.

Maguire, M., Dorafshan, S., & Thomas, R. J. (2018). [SDNET2018](https://doi.org/10.15142/T3TD19), Utah State University, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Original JPEG bytes are embedded in samples.js. Rebuild with Pillow using `python tools/sample.py archive.zip` from the project root and the [Kaggle archive](https://www.kaggle.com/datasets/aniruddhsharma/structural-defects-network-concrete-crack-images). JSZip 3.10.1 is bundled locally, see JSZip-LICENSE.md.

Canvas 2D applies rotation with an automatic center crop, flips, zoom, brightness, contrast, blur and seeded Gaussian noise. Use a browser with Canvas 2D filter support. Batches cycle through the source pool with bounded seeded jitter. The assigned class is inherited from the original. Crops, blur or lighting changes may hide the crack. Inspect outputs before use. This demo has no held-out split. For research, group by original photograph and split before augmentation. Never infer accuracy gains from class counts alone.

For offline replay, install Pillow and NumPy, extract the generated ZIP and run `python replay.py` from its root. Replay writes to Replay/ and uses the same parameters with different filtering and noise implementations. Expect pixel differences. The standalone script expects the original Walls/ paths from the archive.

## Verification

Run `npm install --no-save --package-lock=false jsdom@26 @napi-rs/canvas@0.1.80` and `node tools/check.cjs test-output.zip` from the root for a DOM and canvas integration check. These test dependencies are optional. The test checks class filtering, selection, preview, undo, variants, cancellation and ZIP generation. It does not measure human usability or browser layout.

For user testing, ask participants to identify the minority class and its percentage, create a 15° rotation with 20% brightness, and export a balanced batch. Record completion, time, mistakes and satisfaction without revealing the expected values. Use the demo's 21.2% as the answer for task one.
