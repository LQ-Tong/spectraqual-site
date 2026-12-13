// From the repo root run node tools/check.cjs with jsdom 26 and @napi-rs/canvas installed.
const { JSDOM } = require("jsdom"),
  canvas = require("@napi-rs/canvas"),
  fs = require("node:fs"),
  assert = require("node:assert/strict");
const w = new JSDOM(fs.readFileSync("index.html", "utf8"), {
  runScripts: "outside-only",
  url: "http://localhost/",
}).window;
w.scrollTo = () => {};
w.Image = canvas.Image;
w.setImmediate = setImmediate;
w.Image.prototype.decode ??= function () {
  return this.complete
    ? Promise.resolve()
    : new Promise((ok, fail) => {
        this.onload = ok;
        this.onerror = fail;
      });
};
const c = w.HTMLCanvasElement.prototype;
c.getContext = function () {
  this.native ??= canvas.createCanvas(this.width, this.height);
  return this.native.getContext("2d");
};
c.toDataURL = function () {
  return this.native.toDataURL("image/jpeg");
};
c.toBlob = function (cb) {
  cb(new w.Blob([this.native.toBuffer("image/png")]));
};
let zip;
w.URL.createObjectURL = (b) => {
  zip = b;
  return "blob:demo";
};
w.URL.revokeObjectURL = () => {};
w.HTMLAnchorElement.prototype.click = () => {};
w.eval(fs.readFileSync("jszip.min.js", "utf8"));
const $ = (id) => w.document.getElementById(id);
const wait = () => new Promise((r) => setTimeout(r, 60));
w.eval(
  ["samples.js", "app.js"]
    .map((path) => fs.readFileSync(path, "utf8"))
    .join("\n"),
);
(async () => {
  assert.equal($("grid").children.length, 6);
  w.document.querySelector('[data-class="1"]').click();
  await wait();
  assert.match($("galleryTitle").textContent, /53$/);
  $("grid").querySelector("input").click();
  $("useSelection").click();
  await wait();
  assert.equal($("generate").textContent, "Generate 3 images");
  w.location.hash = "studio";
  await wait();
  assert.equal($("compare").children.length, 2);
  $("reset").click();
  $("undo").click();
  assert.equal($("angle").value, "12");
  $("mode").selectedIndex = 2;
  await $("mode").onchange();
  assert.equal($("compare").children.length, 3);
  w.location.hash = "results";
  await wait();
  $("scope").value = "balance";
  $("scope").onchange();
  assert.equal($("generate").textContent, "Generate 144 images");
  const pending = $("generate").onclick();
  $("cancel").click();
  await pending;
  assert.ok($("archive").disabled);
  await $("generate").onclick();
  assert.equal(
    $("outputs").querySelectorAll("img").length,
    144,
    $("status").textContent,
  );
  await $("archive").onclick();
  const r = new w.FileReader();
  r.onload = () => {
    fs.writeFileSync(
      process.argv[2] || "test-output.zip",
      Buffer.from(r.result),
    );
    console.log(
      "PASS: gallery, selection, preview, undo, variants, cancellation, generation, ZIP",
    );
    w.close();
  };
  r.readAsArrayBuffer(zip);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
