// The globe on the Travel page.
// Places: cities.json. Photos: photos.json, which scripts/travel-photos.R
// writes from the travel-photos folders each time the site is rendered.
// A place with no photos is marked with a ring and has nothing to open.
(async function () {
  const root = document.getElementById("travel-map");
  if (!root) return;
  root.classList.add("travel");
  root.innerHTML = `
    <div class="travel-globe">
      <svg role="img" aria-label="Globe with the places marked. The same places are listed below it."></svg>
      <div class="travel-pop" hidden></div>
      <div class="travel-tools">
        <button type="button" data-do="all">Whole globe</button>
        <button type="button" data-do="out" aria-label="Zoom out">−</button>
        <button type="button" data-do="in" aria-label="Zoom in">+</button>
      </div>
    </div>
    <ul class="travel-list"></ul>
    <dialog class="travel-large">
      <img alt="">
      <div class="travel-bar">
        <span class="travel-where"></span><span class="travel-count"></span>
        <button type="button" data-do="prev" aria-label="Previous picture">←</button>
        <button type="button" data-do="next" aria-label="Next picture">→</button>
        <button type="button" data-do="close">Close</button>
      </div>
    </dialog>`;
  const find = q => root.querySelector(q), on = (name, f) => find(`[data-do=${name}]`).addEventListener("click", f);
  const base = "assets/travel/";
  const load = f => fetch(f).then(r => r.json());
  const [cities, photos, world] = await Promise.all([load(base + "cities.json"), load(base + "photos.json"), load("assets/education/world.json")]);
  const land = topojson.feature(world, world.objects.countries);
  let detail = null; // finer coastlines, drawn once a close-up has stopped moving
  load(base + "world-detail.json").then(w => { detail = topojson.feature(w, w.objects.countries); rest(); }).catch(() => {});
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  for (const c of cities) c.photos = (photos[c.folder] || []).map(f => ({ large: `${base}photos/${c.folder}/${f}`, small: `${base}photos/${c.folder}/small/${f}` }));

  // ---- drawing: a view is [center longitude, center latitude, zoom] ----
  const box = find(".travel-globe"), svg = d3.select(find(".travel-globe svg")), pop = find(".travel-pop"), list = find(".travel-list");
  const start = [-70, 32, 1];
  let view = start.slice(), W = 0, H = 0, chosen = null, over = null, marks = [];
  const CLOSEST = 2200; // the closest zoom, in pixels per radian: about 3 km a pixel
  const projection = d3.geoOrthographic().precision(.5), path = d3.geoPath(projection);
  const sea = svg.append("path").attr("class", "travel-sea");
  const landPath = svg.append("path").attr("class", "travel-land");
  const pins = svg.selectAll("g").data(cities).join("g")
    .attr("class", c => "travel-pin" + (c.photos.length ? "" : " bare"));
  pins.append("circle").attr("r", 6);
  pins.append("text").attr("y", -12).attr("text-anchor", "middle").text(c => c.city);

  const groups = svg.append("g");

  const size = () => Math.min(W, H) * .46; // radius of the globe before zooming
  function aim(v) {
    projection.translate([W / 2, H / 2]).scale(size() * v[2]).rotate([-v[0], -v[1]]);
  }
  let resting;
  function rest() { clearTimeout(resting); resting = setTimeout(() => { if (W) draw(true); }, 120); }

  // Cities that would touch share one numbered marker, until the map is close
  // enough to tell them apart. At the closest zoom any still touching are
  // nudged a few pixels, so that each can be clicked.
  function arrange() {
    const closest = projection.scale() > CLOSEST * .97, seen = cities.filter(c => c.seen);
    if (closest) {
      for (let n = 0; n < 12; n++) for (const a of seen) for (const b of seen) if (a !== b) {
        const dx = b.xy[0] - a.xy[0], dy = b.xy[1] - a.xy[1], d = Math.hypot(dx, dy) || 1, push = (28 - d) / 2;
        if (push > 0) { a.xy = [a.xy[0] - dx / d * push, a.xy[1] - dy / d * push]; b.xy = [b.xy[0] + dx / d * push, b.xy[1] + dy / d * push]; }
      }
    }
    marks = seen.map(c => ({ of: [c], xy: c.xy }));
    while (!closest) { // join the two nearest markers until none are touching
      let pair = null, least = 28;
      for (const a of marks) for (const b of marks) if (a !== b && a.of[0] !== chosen && b.of[0] !== chosen) {
        const d = Math.hypot(a.xy[0] - b.xy[0], a.xy[1] - b.xy[1]);
        if (d < least) { least = d; pair = [a, b]; }
      }
      if (!pair) break;
      const of = pair.flatMap(m => m.of);
      marks = marks.filter(m => !pair.includes(m)).concat({ of, xy: [d3.mean(of, c => c.xy[0]), d3.mean(of, c => c.xy[1])] });
    }
  }
  // Each name goes above, below, right or left of its dot, wherever it is clear.
  function placeNames() {
    const taken = marks.map(m => { const r = m.of.length > 1 ? 13 : 7; return [m.xy[0] - r, m.xy[1] - r, m.xy[0] + r, m.xy[1] + r]; });
    const first = c => (c === chosen ? 2 : 0) + (over && over.of[0] === c ? 1 : 0);
    for (const c of cities) c.name = null;
    for (const { of: [c] } of marks.filter(m => m.of.length === 1).sort((a, b) => first(b.of[0]) - first(a.of[0]))) {
      const big = c === chosen, w = c.city.length * (big ? 10 : 7.6) + 4, [x, y] = c.xy;
      const spots = [["middle", 0, -13], ["middle", 0, big ? 28 : 23], ["start", 13, 5], ["end", -13, 5]];
      if (big) { // below first, since the pictures sit above; if every spot is taken, below anyway
        const [above, below, right, left] = spots;
        spots.splice(0, 4, below, right, left, ...(c.photos.length ? [] : [above]), below);
      }
      for (const [i, [anchor, dx, dy]] of spots.entries()) {
        const left = x + dx - (anchor === "middle" ? w / 2 : anchor === "end" ? w : 0), r = [left, y + dy - 13, left + w, y + dy + 4];
        if (!(big && i === spots.length - 1) && (r[0] < 0 && x > 0 || r[2] > W && x < W || taken.some(t => r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1]))) continue;
        c.name = [anchor, dx, dy];
        taken.push(r);
        break;
      }
    }
  }
  function draw(fine) {
    aim(view);
    sea.attr("d", path({ type: "Sphere" }));
    const close = projection.scale() > 500;
    landPath.attr("d", path(fine === true && close && detail ? detail : land));
    if (fine !== true && close) rest();
    for (const c of cities) {
      c.xy = projection([c.lon, c.lat]);
      c.seen = d3.geoDistance([c.lon, c.lat], [view[0], view[1]]) < 1.5;
    }
    arrange();
    placeNames();
    const alone = new Set(marks.filter(m => m.of.length === 1).map(m => m.of[0]));
    pins.attr("transform", c => `translate(${c.xy})`).attr("display", c => alone.has(c) ? null : "none")
      .classed("on", c => c === chosen).classed("over", c => over && over.of.length === 1 && over.of[0] === c);
    pins.select("text").attr("display", c => c.name ? null : "none")
      .each(function (c) { if (c.name) d3.select(this).attr("text-anchor", c.name[0]).attr("x", c.name[1]).attr("y", c.name[2]); });
    groups.selectAll("g").data(marks.filter(m => m.of.length > 1)).join(e => {
      const g = e.append("g").attr("class", "travel-group");
      g.append("circle").attr("r", 13);
      g.append("text").attr("y", 5).attr("text-anchor", "middle");
      return g;
    }).attr("transform", m => `translate(${m.xy})`).select("text").text(m => m.of.length);
    if (chosen) {
      pop.style.transform = `translate(${chosen.xy[0]}px, ${chosen.xy[1]}px)`;
      pop.hidden = !chosen.seen;
    }
  }

  // ---- moving ----
  const most = () => CLOSEST / size();
  const clamp = v => [((v[0] + 540) % 360) - 180, Math.max(-75, Math.min(80, v[1])), Math.max(1, Math.min(most(), v[2]))];
  function moveTo(target, done) {
    svg.interrupt();
    const from = view.slice(), to = target.slice();
    to[0] = from[0] + ((to[0] - from[0] + 540) % 360 + 360) % 360 - 180; // the short way round
    const end = () => { view = clamp(to); draw(); if (done) done(); };
    if (still.matches) return end();
    // zooms out and in again on a long trip, so the land does not rush past
    const wide = W * 180 / Math.PI / size(), fly = d3.interpolateZoom([from[0], from[1], wide / from[2]], [to[0], to[1], wide / to[2]]);
    svg.transition().duration(Math.max(600, Math.min(2000, fly.duration * .6))).ease(d3.easeCubicInOut)
      .tween("view", () => t => { const p = fly(t); view = [p[0], p[1], wide / p[2]]; draw(); }).on("end", end);
  }
  function zoomBy(f) { svg.interrupt(); moveTo(clamp([view[0], view[1], view[2] * f])); }
  function pan(dx, dy) {
    const p = projection.invert([W / 2 - dx, H / 2 - dy]);
    if (p && p.every(isFinite)) { view = clamp([p[0], p[1], view[2]]); draw(); }
  }

  // ---- choosing a city ----
  function close() {
    chosen = null;
    pop.replaceChildren();
    pop.hidden = true;
    mark();
    draw();
  }
  function mark() { for (const b of list.querySelectorAll("button")) b.setAttribute("aria-pressed", String(cities[b.dataset.i] === chosen)); }
  function choose(c) {
    if (c === chosen) return close();
    close();
    chosen = c;
    mark();
    // zoom in and keep the city low in the frame, so the pictures fit above it
    // and close enough to stand apart from its nearest neighbor
    const gap = d3.min(cities, o => o === c ? 9 : d3.geoDistance([o.lon, o.lat], [c.lon, c.lat]));
    const zoom = Math.min(most(), Math.max(1.9, 45 / gap / size()));
    aim([c.lon, c.lat, zoom]);
    const mid = c.photos.length ? projection.invert([W / 2, H * .2]) : [c.lon, c.lat];
    aim(view);
    moveTo(clamp([mid[0], mid[1], zoom]), () => { if (chosen === c) showPictures(c); });
  }
  function openGroup(m) {
    close();
    const mid = [d3.extent(m.of, c => c.lon), d3.extent(m.of, c => c.lat)].map(e => (e[0] + e[1]) / 2);
    const far = d3.max(m.of, c => d3.geoDistance([c.lon, c.lat], mid));
    moveTo(clamp([mid[0], mid[1], Math.max(view[2] * 1.8, Math.min(W, H) * .33 / far / size())]));
  }
  function showPictures(c) {
    const shown = c.photos.slice(0, 3), n = shown.length;
    const w = Math.min(190, W * .285), h = w * 1.12;
    pop.replaceChildren(...shown.map((photo, i) => {
      const b = document.createElement("button"), img = document.createElement("img");
      const off = i - (n - 1) / 2;
      b.type = "button";
      b.className = "travel-print";
      b.setAttribute("aria-label", `${c.city}, picture ${i + 1} of ${c.photos.length}`);
      b.style.cssText = `width:${w}px;height:${h}px;--x:${off * w * 1.06 - w / 2}px;--y:${-h - 30 + Math.abs(off) * 12}px;--turn:${off * 6}deg;--wait:${i * 80}ms`;
      img.src = photo.small;
      img.alt = "";
      b.append(img);
      if (i === n - 1 && c.photos.length > n) {
        const more = document.createElement("span");
        more.textContent = "+" + (c.photos.length - n);
        b.append(more);
      }
      b.addEventListener("click", () => openLarge(c, i));
      return b;
    }));
    pop.hidden = false;
  }

  // ---- one picture, large ----
  const large = find(".travel-large"), picture = large.querySelector("img");
  let at = 0, album = null;
  function openLarge(c, i) { album = c; turn(i); large.showModal(); }
  function turn(i) {
    const n = album.photos.length;
    at = (i + n) % n;
    picture.src = album.photos[at].large;
    picture.alt = `${album.city}, picture ${at + 1}`;
    find(".travel-where").textContent = `${album.city}, ${album.country}`;
    find(".travel-count").textContent = `${at + 1} / ${n}`;
  }
  on("prev", () => turn(at - 1));
  on("next", () => turn(at + 1));
  on("close", () => large.close());
  large.addEventListener("click", e => { if (e.target === large) large.close(); });
  large.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") turn(at - 1);
    if (e.key === "ArrowRight") turn(at + 1);
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && chosen && !large.open) close(); });

  // ---- mouse and touch: drag to move, pinch or ctrl + wheel to zoom ----
  const near = e => {
    const b = box.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    let best = null, dist = e.pointerType === "touch" ? 26 : 18;
    for (const m of marks) { const d = Math.hypot(m.xy[0] - x, m.xy[1] - y); if (d < dist) { best = m; dist = d; } }
    return best;
  };
  const down = new Map(), node = svg.node();
  let moved = 0;
  const spread = () => { const [a, b] = [...down.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  node.addEventListener("pointerdown", e => {
    if (!down.size) moved = 0;
    down.set(e.pointerId, [e.clientX, e.clientY]);
    node.setPointerCapture(e.pointerId);
  });
  node.addEventListener("pointermove", e => {
    const p = down.get(e.pointerId);
    if (!p) {
      if (d3.active(node)) return;
      const m = near(e);
      node.style.cursor = m ? "pointer" : "";
      if ((m && m.of[0]) !== (over && over.of[0])) { over = m; box.title = m && m.of.length > 1 ? m.of.map(c => c.city).join(", ") : ""; draw(true); }
      return;
    }
    const was = down.size > 1 ? spread() : 0, dx = e.clientX - p[0], dy = e.clientY - p[1];
    moved += Math.hypot(dx, dy);
    down.set(e.pointerId, [e.clientX, e.clientY]);
    if (moved < 6) return;
    svg.interrupt();
    if (was) { view = clamp([view[0], view[1], view[2] * spread() / was]); draw(); }
    else pan(dx, dy);
  });
  const up = e => {
    if (!down.delete(e.pointerId) || e.type !== "pointerup" || down.size || moved >= 6) return;
    const m = near(e);
    over = null;
    if (m && m.of.length > 1) openGroup(m); else if (m) choose(m.of[0]); else if (chosen) close();
  };
  node.addEventListener("pointerup", up);
  node.addEventListener("pointercancel", up);
  node.addEventListener("wheel", e => {
    if (!e.ctrlKey && !e.metaKey) return; // a plain wheel scrolls the page
    e.preventDefault();
    svg.interrupt();
    view = clamp([view[0], view[1], view[2] * Math.exp(-e.deltaY * .008)]);
    draw();
  }, { passive: false });

  on("in", () => zoomBy(1.6));
  on("out", () => zoomBy(1 / 1.6));
  on("all", () => { close(); moveTo(start); });

  // ---- the same cities as a list, by country ----
  for (const [country, group] of d3.group(cities, c => c.country)) {
    const li = document.createElement("li"), name = document.createElement("span");
    name.textContent = country;
    li.append(name);
    for (const c of group) {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.i = cities.indexOf(c);
      b.textContent = c.city;
      if (!c.photos.length) b.className = "bare";
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => {
        choose(c);
        if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: "center", behavior: still.matches ? "auto" : "smooth" });
      });
      li.append(b);
    }
    list.append(li);
  }

  new ResizeObserver(() => {
    if (box.clientWidth === W && box.clientHeight === H) return;
    W = box.clientWidth;
    H = box.clientHeight;
    svg.attr("viewBox", `0 0 ${W} ${H}`);
    draw();
    if (chosen && pop.childElementCount) showPictures(chosen);
  }).observe(box);
})();
