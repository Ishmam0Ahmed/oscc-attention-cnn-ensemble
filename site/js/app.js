import { MODELS, METRICS, ATTENTION, GROUPS } from "./data.js";

const NS = "http://www.w3.org/2000/svg";
const tip = document.getElementById("tip");

function el(name, attrs = {}, parent) {
  const e = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
}

function showTip(evt, html) {
  tip.innerHTML = html;
  tip.hidden = false;
  const pad = 14;
  const r = tip.getBoundingClientRect();
  let x = evt.clientX + pad;
  let y = evt.clientY + pad;
  if (x + r.width > innerWidth - 8) x = evt.clientX - r.width - pad;
  if (y + r.height > innerHeight - 8) y = evt.clientY - r.height - pad;
  tip.style.transform = `translate(${x}px, ${y}px)`;
}
const hideTip = () => { tip.hidden = true; };

const fmt = (v, m) => (METRICS[m].unit === "%" ? `${v.toFixed(2)}%` : v.toFixed(3));

// ---------- Grad-CAM viewer ----------
// The figure from the notebook holds three rows: original, activation map, overlay.
const CROPS = [
  { name: "OSCC sample 1", caption: "Cancer tissue. The model fires on dense, irregular clusters of cells.", y: 22 },
  { name: "OSCC sample 2", caption: "Cancer tissue. Attention concentrates on a nest of atypical cells and the lower edge of the epithelium.", y: 388 },
  { name: "Normal tissue", caption: "Normal tissue. Activation is weaker and spread out, with no single focus.", y: 754 },
];
const COL_ORIGINAL = 8;
const COL_OVERLAY = 738;
const SIZE = 338;

const figure = new Image();
figure.src = "assets/gradcam_full_pipeline_100x.jpg";
const before = document.getElementById("cam-before");
const after = document.getElementById("cam-after");
const slider = document.getElementById("cam-slider");
const camCaption = document.getElementById("cam-caption");
const camButtons = document.getElementById("cam-samples");
let sample = 0;

function drawCam() {
  if (!figure.complete || !figure.naturalWidth) return;
  const c = CROPS[sample];
  for (const [canvas, x] of [[before, COL_ORIGINAL], [after, COL_OVERLAY]]) {
    const ctx = canvas.getContext("2d");
    ctx.drawImage(figure, x, c.y, SIZE, SIZE, 0, 0, canvas.width, canvas.height);
  }
  camCaption.textContent = c.caption;
}
function setSplit() {
  after.style.clipPath = `inset(0 0 0 ${slider.value}%)`;
  document.getElementById("cam-handle").style.left = `${slider.value}%`;
}
CROPS.forEach((c, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = c.name;
  b.setAttribute("aria-pressed", i === 0);
  b.addEventListener("click", () => {
    sample = i;
    [...camButtons.children].forEach((x, k) => x.setAttribute("aria-pressed", k === i));
    drawCam();
  });
  camButtons.appendChild(b);
});
figure.addEventListener("load", drawCam);
slider.addEventListener("input", setSplit);
setSplit();

// ---------- Model comparison ----------
const chart = document.getElementById("models-chart");
const tabs = document.getElementById("metric-tabs");
const metricNote = document.getElementById("metric-note");
let metric = "acc";

for (const [key, m] of Object.entries(METRICS)) {
  const b = document.createElement("button");
  b.type = "button";
  b.role = "tab";
  b.textContent = m.label;
  b.dataset.metric = key;
  b.setAttribute("aria-selected", key === metric);
  b.addEventListener("click", () => { metric = key; drawModels(); });
  tabs.appendChild(b);
}

function drawModels() {
  [...tabs.children].forEach(b => b.setAttribute("aria-selected", b.dataset.metric === metric));
  const m = METRICS[metric];
  metricNote.textContent = m.note;
  const rows = [...MODELS].sort((a, b) => (m.lowerBetter ? a[metric] - b[metric] : b[metric] - a[metric]));
  const values = rows.map(r => r[metric]);
  const lo = m.lowerBetter ? 0 : Math.floor(Math.min(...values) * (m.unit === "%" ? 1 : 100) / 5) * 5 / (m.unit === "%" ? 1 : 100);
  const hi = m.lowerBetter ? Math.max(...values) * 1.1 : m.unit === "%" ? 100 : 1;

  const W = 760, rowH = 26, top = 8, left = 180, right = 70;
  const H = top + rows.length * rowH + 28;
  chart.innerHTML = "";
  chart.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const x = v => left + ((v - lo) / (hi - lo)) * (W - left - right);

  // Grid and axis on round steps
  const range = hi - lo;
  const step = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20].find(s => range / s <= 6);
  for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + 1e-9; v += step) {
    el("line", { x1: x(v), x2: x(v), y1: top, y2: H - 22, class: "grid" }, chart);
    el("text", { x: x(v), y: H - 6, class: "axis", "text-anchor": "middle" }, chart).textContent = m.unit === "%" ? `${Math.round(v)}%` : v.toFixed(step < 0.1 ? 2 : 1);
  }

  rows.forEach((r, i) => {
    const y = top + i * rowH;
    const g = el("g", { class: "bar-row", tabindex: 0, "aria-label": `${r.name}: ${fmt(r[metric], metric)}` }, chart);
    el("rect", { x: 0, y, width: W, height: rowH, class: "hit" }, g);
    el("text", { x: left - 10, y: y + rowH / 2 + 4, class: `bar-label${r.name === "Soft-Vote Top-5" ? " best" : ""}`, "text-anchor": "end" }, g).textContent = r.name;
    const w = Math.max(2, x(r[metric]) - left);
    // Bar anchored at the baseline: square left edge, 4px rounded data end.
    el("path", { d: `M${left} ${y + 6}h${w - 4}a4 4 0 0 1 4 4v${rowH - 20}a4 4 0 0 1 -4 4h${-(w - 4)}z`, fill: GROUPS[r.group].color }, g);
    el("text", { x: left + w + 6, y: y + rowH / 2 + 4, class: "bar-value" }, g).textContent = fmt(r[metric], metric);
    const html = `<strong>${r.name}</strong><span>${GROUPS[r.group].label}</span>${Object.entries(METRICS).map(([k, mm]) => `<div class="${k === metric ? "cur" : ""}"><span>${mm.label}</span><b>${fmt(r[k], k)}</b></div>`).join("")}`;
    g.addEventListener("pointermove", e => showTip(e, html));
    g.addEventListener("pointerleave", hideTip);
    g.addEventListener("focus", () => { const b = g.getBoundingClientRect(); showTip({ clientX: b.left + left, clientY: b.bottom }, html); });
    g.addEventListener("blur", hideTip);
  });
}

// ---------- Attention dumbbells ----------
function drawAttention() {
  const svg = document.getElementById("attn-chart");
  const W = 760, rowH = 40, top = 10, left = 150, right = 90;
  const H = top + ATTENTION.length * rowH + 26;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const lo = 80, hi = 95;
  const x = v => left + ((v - lo) / (hi - lo)) * (W - left - right);
  for (let v = lo; v <= hi; v += 5) {
    el("line", { x1: x(v), x2: x(v), y1: top, y2: H - 22, class: "grid" }, svg);
    el("text", { x: x(v), y: H - 6, class: "axis", "text-anchor": "middle" }, svg).textContent = `${v}%`;
  }
  ATTENTION.forEach((a, i) => {
    const y = top + i * rowH + rowH / 2;
    const d = a.attn - a.base;
    const g = el("g", { class: "bar-row", tabindex: 0, "aria-label": `${a.backbone}: ${a.base}% without attention, ${a.attn}% with ${a.type}` }, svg);
    el("rect", { x: 0, y: y - rowH / 2, width: W, height: rowH, class: "hit" }, g);
    el("text", { x: left - 14, y: y - 2, class: "bar-label", "text-anchor": "end" }, g).textContent = a.backbone;
    el("text", { x: left - 14, y: y + 12, class: "axis", "text-anchor": "end" }, g).textContent = `+ ${a.type}`;
    el("line", { x1: x(a.base), x2: x(a.attn), y1: y, y2: y, class: d >= 0 ? "dumb up" : "dumb down" }, g);
    el("circle", { cx: x(a.base), cy: y, r: 6, fill: GROUPS.baseline.color, class: "dot" }, g);
    el("circle", { cx: x(a.attn), cy: y, r: 6, fill: GROUPS.attention.color, class: "dot" }, g);
    el("text", { x: x(Math.max(a.base, a.attn)) + 12, y: y + 4, class: "bar-value" }, g).textContent = `${d >= 0 ? "+" : "−"}${Math.abs(d).toFixed(2)}`;
    const html = `<strong>${a.backbone}</strong><div><span>Without attention</span><b>${a.base.toFixed(2)}%</b></div><div><span>With ${a.type}</span><b>${a.attn.toFixed(2)}%</b></div><div class="cur"><span>Change</span><b>${d >= 0 ? "+" : "−"}${Math.abs(d).toFixed(2)} pts</b></div>`;
    g.addEventListener("pointermove", e => showTip(e, html));
    g.addEventListener("pointerleave", hideTip);
  });
}

// ---------- Legend ----------
document.querySelectorAll(".legend").forEach(lg => {
  const keys = lg.dataset.groups.split(",");
  for (const k of keys) {
    const s = document.createElement("span");
    s.innerHTML = `<i style="background:${GROUPS[k].color}"></i>${lg.dataset[k] ?? GROUPS[k].label}`;
    lg.appendChild(s);
  }
});

drawModels();
drawAttention();

// ---------- Table view ----------
(function buildTable() {
  const t = document.getElementById("models-table");
  const keys = Object.keys(METRICS);
  t.innerHTML = `<thead><tr><th>Model</th><th>Type</th>${keys.map(k => `<th>${METRICS[k].label}</th>`).join("")}</tr></thead><tbody>${MODELS.map(r => `<tr${r.name === "Soft-Vote Top-5" ? ' class="best"' : ""}><td>${r.name}</td><td>${GROUPS[r.group].label}</td>${keys.map(k => `<td>${fmt(r[k], k)}</td>`).join("")}</tr>`).join("")}</tbody>`;
})();
