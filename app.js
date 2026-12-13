"use strict";
const $ = (id) => document.getElementById(id),
  all = (selector) => [...document.querySelectorAll(selector)];
const positive = samples.filter((s) => s.pos),
  P = positive.length,
  N = samples.length - P;
const nameOf = (s) => s.path.split("/").pop(),
  label = (s) => (s.pos ? "Cracked" : "Non-cracked");
let current = positive[0],
  page = 0,
  view,
  matches = [],
  generated = [],
  busy = false,
  stop = false;
const show = (id, visible) => ($(id).hidden = !visible);
$("help").onclick = () => document.querySelector("dialog").showModal();
function route() {
  view =
    ["studio", "results", "explorer"].find((v) => location.hash === "#" + v) ||
    "overview";
  all("section").forEach(
    (el) =>
      (el.hidden =
        el.id !== view && !(view === "overview" && el.id === "explorer")),
  );
  all("nav a").forEach((a) =>
    a.hash === "#" + view
      ? a.setAttribute("aria-current", "page")
      : a.removeAttribute("aria-current"),
  );
  show("browse", view === "overview");
  document.querySelector(".filters").hidden = view !== "explorer";
  show("pages", view === "explorer");
  if (view === "studio") preview();
  else if (view === "results") plan();
  else gallery();
  window.scrollTo(0, 0);
}
window.onhashchange = route;
function filtered(id) {
  return samples.filter((s) => !$(id).value || +s.pos === +$(id).value);
}
function histogram() {
  const data = filtered("histClass"),
    bins = Array(32).fill(0);
  data.forEach((s) => bins[s.light >> 3]++);
  const peak = Math.max(...bins);
  $("hist").innerHTML =
    "<span>Images per bin · peak " +
    peak +
    '</span><div class="plot">' +
    bins
      .map(
        (n, i) =>
          '<div title="' +
          i * 8 +
          "–" +
          (i * 8 + 7) +
          ": " +
          n +
          ' images" style="height:' +
          (100 * n) / peak +
          '%"></div>',
      )
      .join("") +
    '</div><div class="row"><span>0</span><span>64</span><span>128</span><span>192</span><span>255</span></div><p>Mean brightness: <b>' +
    (data.reduce((sum, s) => sum + s.light, 0) / data.length).toFixed(1) +
    "</b> / 255 · " +
    data.length +
    " images</p>";
}
$("histClass").onchange = histogram;
function openImage(s) {
  if (current !== s && $("scope").value === "one") clearBatch();
  current = s;
  location.hash = "studio";
}
const selected = new Set();
const picked = () => $("scope").value === "selected";
function selectionChanged() {
  $("selectedCount").textContent =
    selected.size + " selected · up to 25 images";
  $("useSelection").disabled = !selected.size;
  $("scope").querySelector('[value="selected"]').disabled = !selected.size;
  if (picked()) {
    clearBatch();
    if (!selected.size) $("scope").value = "balance";
  }
  all("#grid input").forEach(
    (box) => (box.disabled = !box.checked && selected.size >= 25),
  );
}
$("clearSelection").onclick = () => {
  selected.clear();
  selectionChanged();
  gallery();
};
$("useSelection").onclick = () => {
  if (!picked()) clearBatch();
  $("scope").value = "selected";
  location.hash = "results";
};
function gallery() {
  show("selection", view === "explorer");
  const overview = view === "overview",
    key = $("sort").value;
  matches = filtered("filter").filter((s) =>
    nameOf(s).includes($("query").value.trim().toLowerCase()),
  );
  if (key)
    matches.sort((a, b) =>
      key === "path" ? nameOf(a).localeCompare(nameOf(b)) : b[key] - a[key],
    );
  $("galleryTitle").textContent = overview
    ? "Sample preview"
    : "Image explorer · " + matches.length;
  const neg = samples.filter((s) => !s.pos);
  const data = overview
    ? [positive[0], neg[0], neg[1], positive[1], neg[2], positive[2]]
    : matches.slice(page * 18, page * 18 + 18);
  $("grid").replaceChildren();
  for (const s of data) {
    const tile = document.createElement("button");
    tile.className = "tile";
    tile.innerHTML =
      '<img alt="" src="' +
      s.src +
      '"><div>' +
      nameOf(s) +
      '<br><span class="tag ' +
      (s.pos ? "" : "negative") +
      '">' +
      label(s) +
      "</span></div>";
    tile.onclick = () => openImage(s);
    if (overview) $("grid").append(tile);
    else {
      const box = document.createElement("div"),
        lab = document.createElement("label"),
        check = document.createElement("input");
      check.type = "checkbox";
      check.checked = selected.has(s);
      check.setAttribute("aria-label", "Select " + nameOf(s));
      check.onchange = () => {
        if (check.checked) selected.add(s);
        else selected.delete(s);
        selectionChanged();
      };
      lab.append("Select", check);
      box.append(tile, lab);
      $("grid").append(box);
    }
  }
  $("selectedCount").textContent =
    selected.size + " selected · up to 25 images";
  $("useSelection").disabled = !selected.size;
  all("#grid input").forEach(
    (box) => (box.disabled = !box.checked && selected.size >= 25),
  );
  $("prev").disabled = !page;
  $("next").disabled = (page + 1) * 18 >= matches.length;
  $("random").disabled = !matches.length;
  $("position").textContent = matches.length
    ? "Page " + (page + 1) + " of " + Math.ceil(matches.length / 18)
    : "No matches. Clear the search or change class.";
}
for (const id of ["filter", "sort", "query"])
  $(id).oninput = () => {
    page = 0;
    gallery();
  };
all("[data-class]").forEach(
  (b) =>
    (b.onclick = () => {
      page = 0;
      $("filter").value = b.dataset.class;
      $("query").value = "";
      location.hash = "explorer";
    }),
);
$("browse").onclick = () => {
  page = 0;
  $("filter").value = $("query").value = "";
};
$("prev").onclick = () => {
  page--;
  gallery();
  window.scrollTo(0, 0);
};
$("next").onclick = () => {
  page++;
  gallery();
  window.scrollTo(0, 0);
};
$("random").onclick = () =>
  openImage(matches[Math.floor(Math.random() * matches.length)]);

// Image settings are immutable snapshots, shared by preview and export.
const ranges = [
  ["angle", "Rotation", -30, 30, "°"],
  ["brightness", "Brightness", -40, 40, "%"],
  ["contrast", "Contrast", -40, 40, "%"],
  ["zoom", "Zoom", 100, 150, "%"],
  ["blur", "Gaussian blur", 0, 3, " px"],
  ["noise", "Gaussian noise", 0, 30, ""],
  ["flipX", "Horizontal flip"],
  ["flipY", "Vertical flip"],
];
const base = {
  angle: 0,
  brightness: 0,
  contrast: 0,
  zoom: 100,
  blur: 0,
  noise: 0,
  flipX: false,
  flipY: false,
};
let settings = { ...base, angle: 12, brightness: 10 },
  past = [],
  future = [],
  prior,
  revision = 0;
for (const [id, title, min, max, unit] of ranges) {
  const label = document.createElement("label");
  label.htmlFor = id;
  label.innerHTML =
    title +
    (unit === undefined
      ? '<input type="checkbox" id="' + id + '">'
      : '<output id="v' +
        id +
        '"></output><input type="range" min="' +
        min +
        '" max="' +
        max +
        '" id="' +
        id +
        '">');
  $("controls").append(label);
  $(id).oninput = (e) => {
    prior ??= settings;
    settings = {
      ...settings,
      [id]: unit === undefined ? e.target.checked : +e.target.value,
    };
    clearBatch();
    preview();
  };
  $(id).onchange = () => {
    if (prior) past.push(prior);
    prior = null;
    future = [];
    sync();
  };
}
function sync() {
  for (const [id, , , , unit] of ranges) {
    if (unit === undefined) $(id).checked = settings[id];
    else {
      $(id).value = settings[id];
      $("v" + id).textContent = settings[id] + unit;
    }
  }
  $("undo").disabled = !past.length;
  $("redo").disabled = !future.length;
}
function change(next, redo = false) {
  if (!redo) {
    past.push(settings);
    future = [];
  }
  settings = next;
  clearBatch();
  preview();
}
let saved;
$("savePreset").onclick = () => {
  saved = { ...settings };
  $("restore").disabled = false;
  $("restore").textContent = "Load saved preset";
};
$("restore").onclick = () => change({ ...saved });
$("reset").onclick = () => change({ ...base });
$("undo").onclick = () => {
  future.push(settings);
  change(past.pop(), true);
};
$("redo").onclick = () => {
  past.push(settings);
  change(future.pop(), true);
};
$("shuffle").onclick = () =>
  change(
    Object.fromEntries(
      ranges.map(([id, , min, max]) => [
        id,
        min === undefined
          ? Math.random() < 0.5
          : min + Math.floor(Math.random() * (max - min + 1)),
      ]),
    ),
  );
function rng(seed) {
  let x = seed >>> 0;
  return () =>
    ((x = (Math.imul(1664525, x) + 1013904223) >>> 0) + 0.5) / 4294967296;
}
function variant(i) {
  const seed = 4032 + i * 7919,
    random = rng(seed);
  const offset = (key, r, limit) =>
    Math.round(
      Math.max(
        -limit,
        Math.min(limit, settings[key] + (random() * 2 - 1) * r),
      ) * 100,
    ) / 100;
  return {
    ...settings,
    angle: offset("angle", 5, 30),
    brightness: offset("brightness", 10, 40),
    seed,
  };
}
async function load(s) {
  const img = new Image();
  img.src = s.src;
  await img.decode();
  return img;
}
function transform(img, t) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  const a = (t.angle * Math.PI) / 180,
    scale = ((Math.abs(Math.sin(a)) + Math.cos(a)) * t.zoom) / 100;
  ctx.translate(128, 128);
  ctx.rotate(a);
  ctx.scale(t.flipX ? -scale : scale, t.flipY ? -scale : scale);
  ctx.filter =
    "brightness(" +
    (100 + t.brightness) +
    "%) contrast(" +
    (100 + t.contrast) +
    "%) blur(" +
    t.blur +
    "px)";
  ctx.drawImage(img, -128, -128);
  const pixels = ctx.getImageData(0, 0, 256, 256),
    d = pixels.data,
    random = rng(t.seed || 4032);
  let mean = 0;
  for (let i = 0; i < d.length; i += 4) {
    if (t.noise) {
      const v =
        t.noise *
        Math.sqrt(-2 * Math.log(random())) *
        Math.cos(2 * Math.PI * random());
      d[i] += v;
      d[i + 1] += v;
      d[i + 2] += v;
    }
    d[i + 3] = 255;
    mean += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  }
  ctx.putImageData(pixels, 0, 0);
  c.dataset.light = Math.round(mean / 65536);
  return c;
}
let previewCanvas;
async function preview() {
  const rev = ++revision;
  sync();
  $("saveImage").disabled = true;
  $("filename").textContent = nameOf(current);
  $("meta").textContent =
    label(current) +
    " · Brightness " +
    current.light +
    " / 255 · Contrast (σ) " +
    current.contrast;
  try {
    const img = await load(current);
    if (rev !== revision) return;
    const mode = $("mode").selectedIndex;
    $("compare").replaceChildren();
    $("compare").className = mode === 1 ? "wipe" : "";
    show("swipe", mode === 1);
    function add(c, title) {
      const fig = document.createElement("figure"),
        caption = document.createElement("figcaption");
      caption.textContent = title;
      fig.append(c, caption);
      $("compare").append(fig);
      return c;
    }
    if (mode === 2) {
      for (let i = 0; i < 3; i++) {
        const v = variant(i),
          c = add(
            transform(img, v),
            v.angle + "° · " + v.brightness + "% light",
          );
        if (!i) previewCanvas = c;
      }
    } else {
      add(transform(img, base), "Original");
      previewCanvas = add(transform(img, settings), "Augmented");
      if (mode === 1) $("swipe").oninput();
    }
    $("metrics").textContent =
      (mode === 2
        ? "First variant · "
        : mode === 1
          ? "Augmented left / original right · "
          : "") +
      "Mean brightness: " +
      current.light +
      " → " +
      previewCanvas.dataset.light +
      " / 255";
    $("warning").textContent =
      settings.blur >= 2 ||
      settings.zoom >= 125 ||
      settings.noise >= 20 ||
      Math.abs(settings.brightness) >= 30
        ? "Check detail loss before exporting. A faint crack may be obscured."
        : "";
    $("saveImage").disabled = false;
  } catch (e) {
    console.error(e);
    $("warning").textContent = "Preview unavailable. Try another image.";
  }
}
$("swipe").oninput = () =>
  (previewCanvas.style.clipPath =
    "inset(0 " + (100 - $("swipe").value) + "% 0 0)");
$("mode").onchange = preview;
$("saveImage").onclick = () =>
  previewCanvas.toBlob((b) => download("preview.png", b));
$("use").onclick = () => {
  location.hash = "results";
};
let target = 50,
  count = 3;
const one = () => $("scope").value !== "balance";
function jobs() {
  const n = one()
    ? count * (picked() ? selected.size : 1)
    : Math.ceil((N * target) / (100 - target)) - P;
  return Array.from({ length: n }, (_, i) => {
    const s = picked()
      ? [...selected][i % selected.size]
      : one()
        ? current
        : positive[i % P];
    return {
      source: s.path,
      output:
        "Generated/" +
        label(s) +
        "/" +
        i +
        "_" +
        nameOf(s).replace(".jpg", ".png"),
      params: variant(i),
    };
  });
}
function summary() {
  const n = jobs().length,
    p =
      P +
      jobs().filter((job) => job.source.startsWith("Walls/Cracked/")).length;
  return [
    ["Original", P, N],
    [generated.length ? "Generated dataset" : "Projected", p, N + P + n - p],
  ];
}
function updatePlan() {
  $("settingValue").textContent = one() ? count : target + "%";
  $("bars").innerHTML = summary()
    .map(([title, p, n]) => {
      const pct = (100 * p) / (p + n);
      return (
        "<p>" +
        title +
        " · " +
        (p + n) +
        ' images</p><div class="stack"><div style="width:' +
        pct +
        '%"></div></div><div class="row"><span><i></i> ' +
        p +
        " cracked (" +
        pct.toFixed(1) +
        '%)</span><span><i class="neg"></i> ' +
        n +
        " non-cracked</span></div>"
      );
    })
    .join("");
  $("resultTitle").textContent = generated.length
    ? "Generated distribution"
    : "Projected distribution";
  $("generate").textContent = "Generate " + jobs().length + " images";
  $("archive").disabled = !generated.length;
}
function plan() {
  $("settings").innerHTML =
    '<label for="setting">' +
    (picked()
      ? "Copies per image (" + selected.size + " selected)"
      : one()
        ? "Copies of " + nameOf(current)
        : "Target cracked share") +
    '<output id="settingValue"></output><input id="setting" type="range" ' +
    (one()
      ? 'min="1" max="10" value="' + count + '"'
      : 'min="22" max="50" value="' + target + '"') +
    "></label>";
  $("setting").oninput = (e) => {
    if (one()) count = +e.target.value;
    else target = +e.target.value;
    clearBatch();
    updatePlan();
  };
  $("recipe").textContent =
    "Base settings · " +
    ranges
      .map(
        ([id, title, , , unit]) =>
          title +
          " " +
          (unit === undefined
            ? settings[id]
              ? "on"
              : "off"
            : settings[id] + unit),
      )
      .join(" · ");
  updatePlan();
}
$("scope").onchange = () => {
  clearBatch();
  plan();
};
function clearBatch() {
  generated = [];
  $("status").textContent = "";
  $("outputs").replaceChildren();
  $("archive").disabled = true;
}
function lock(value) {
  busy = value;
  for (const el of all(
    "header, #overview, #explorer, #studio, #results select, #results input, #results a, #results button:not(#cancel)",
  ))
    el.inert = value;
  show("cancel", value);
}
$("cancel").onclick = () => {
  stop = true;
};
const frame = () => new Promise((resolve) => setTimeout(resolve, 0));
const png = (c) =>
  new Promise((resolve, reject) =>
    c.toBlob((blob) =>
      blob ? resolve(blob) : reject(Error("PNG encoding failed")),
    ),
  );
$("generate").onclick = async () => {
  if (busy) return;
  clearBatch();
  updatePlan();
  stop = false;
  lock(true);
  const list = jobs(),
    files = [];
  try {
    for (const job of list) {
      $("status").textContent =
        "Processing " + (files.length + 1) + " of " + list.length;
      const c = transform(
        await load(samples.find((s) => s.path === job.source)),
        job.params,
      );
      files.push({
        blob: await png(c),
        light: +c.dataset.light,
        thumb: c.toDataURL("image/jpeg", 0.8),
      });
      await frame();
      if (stop) {
        $("status").textContent = "Cancelled. Originals unchanged.";
        return;
      }
    }
    generated = files;
    const groups = [
      list.map((job) => samples.find((s) => s.path === job.source)),
      files,
    ];
    const bins = groups.map((group) =>
      Array.from(
        { length: 16 },
        (_, i) => group.filter((s) => s.light >> 4 === i).length,
      ),
    );
    const peak = Math.max(...bins.flat());
    const charts = bins
      .map(
        (data, i) =>
          "<article><h3>" +
          (i ? "Generated" : "Source (with repeats)") +
          "</h3><p>Mean brightness · " +
          (
            groups[i].reduce((sum, s) => sum + s.light, 0) / files.length
          ).toFixed(1) +
          ' / 255</p><div class="plot">' +
          data
            .map(
              (n, j) =>
                '<div title="' +
                j * 16 +
                "–" +
                (j * 16 + 15) +
                ": " +
                n +
                '" style="height:' +
                (100 * n) / peak +
                '%"></div>',
            )
            .join("") +
          '</div><div class="row"><span>0</span><span>Intensity · peak ' +
          peak +
          " images</span><span>255</span></div></article>",
      )
      .join("");
    $("outputs").innerHTML =
      '<h2>Brightness comparison</h2><div class="columns">' +
      charts +
      "</div><h2>Generated images · " +
      files.length +
      '</h2><div class="outputs">' +
      files
        .map(
          (f, i) =>
            '<figure><img loading="lazy" src="' +
            f.thumb +
            '" alt="Variant ' +
            (i + 1) +
            '"><figcaption>' +
            list[i].source.split("/").pop() +
            " · " +
            list[i].params.angle +
            "°</figcaption></figure>",
        )
        .join("") +
      "</div>";
    $("status").textContent =
      files.length + " images ready. Review the gallery before downloading.";
  } catch (e) {
    console.error(e);
    clearBatch();
    $("status").textContent = "Generation failed. Check image files and retry.";
  } finally {
    lock(false);
    updatePlan();
  }
};
function download(name, data, type = "application/octet-stream") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    data instanceof Blob ? data : new Blob([data], { type }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
const credit =
  "SDNET2018, Maguire, Dorafshan & Thomas (2018), Utah State University. https://doi.org/10.15142/T3TD19 CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ . Walls contains originals. Generated contains transformed derivatives.";
const config = () =>
  JSON.stringify(
    {
      credit,
      scope: $("scope").value,
      targetPercent: one() ? null : target,
      base: settings,
      jobs: jobs(),
    },
    null,
    2,
  );
const csv = () =>
  [
    "state,cracked,non_cracked,total,positive_percent",
    ...summary().map(([state, p, n]) =>
      [state, p, n, p + n, ((p * 100) / (p + n)).toFixed(3)].join(","),
    ),
  ].join("\n");
$("config").onclick = () =>
  download("recipe.json", config(), "application/json");
$("csv").onclick = () => download("statistics.csv", csv(), "text/csv");
function script() {
  return `"""Run with Python 3, Pillow and NumPy in the extracted dataset folder.
Replays the recipe with different interpolation and noise sampling from Canvas.
${credit}
"""
import json, math
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps, ImageFilter

recipe = json.loads(r'''${config()}''')
for job in recipe["jobs"]:
    p = job["params"]
    im = Image.open(job["source"]).convert("RGB")
    if p["flipX"]:
        im = ImageOps.mirror(im)
    if p["flipY"]:
        im = ImageOps.flip(im)
    a = math.radians(p["angle"])
    scale = (math.cos(a)+abs(math.sin(a))) * p["zoom"]/100
    c, s = math.cos(a)/scale, math.sin(a)/scale
    im = im.transform((256,256), Image.Transform.AFFINE,
        (c,s,128*(1-c-s),-s,c,128*(1+s-c)), Image.Resampling.BILINEAR)
    arr = np.asarray(im, dtype=float)*(1+p["brightness"]/100)
    arr = (arr-127.5)*(1+p["contrast"]/100)+127.5
    im = Image.fromarray(arr.clip(0,255).astype("uint8")).filter(ImageFilter.GaussianBlur(p["blur"]))
    noise = np.random.default_rng(p["seed"]).normal(0,p["noise"],(256,256,1))
    dest = Path("Replay") / job["output"]
    dest.parent.mkdir(parents=True,exist_ok=True)
    Image.fromarray((np.asarray(im)+noise).clip(0,255).astype("uint8")).save(dest)
`;
}
$("python").onclick = () => download("replay.py", script(), "text/plain");
$("archive").onclick = async () => {
  if (busy || !generated.length) return;
  lock(true);
  stop = false;
  try {
    const zip = new JSZip();
    samples.forEach((s) =>
      zip.file(s.path, s.src.split(",")[1], { base64: true }),
    );
    jobs().forEach((job, i) => zip.file(job.output, generated[i].blob));
    zip
      .file("recipe.json", config())
      .file("statistics.csv", csv())
      .file("CREDITS.txt", credit)
      .file("replay.py", script());
    const blob = await zip.generateAsync({ type: "blob" }, (m) => {
      $("status").textContent = "Packing " + Math.round(m.percent) + "%";
    });
    if (!stop) download("AugmentLab-dataset.zip", blob);
    $("status").textContent = stop
      ? "Download cancelled."
      : "Dataset ZIP prepared.";
  } catch (e) {
    console.error(e);
    $("status").textContent = "ZIP unavailable. Check jszip.min.js and retry.";
  } finally {
    lock(false);
  }
};
histogram();
route();
