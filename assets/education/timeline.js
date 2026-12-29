// Education timeline linked to a map. The stages live in education.json:
// to add one, add an entry there and put its logo in logos/.
(async function () {
  const root = document.getElementById("education-timeline");
  if (!root) return;
  const base = "assets/education/";
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };
  const schoolColors = (node, d) => {
    node.style.setProperty("--school-light", d.color);
    node.style.setProperty("--school-dark", d.colorDark || d.color);
  };

  const [stages, world] = await Promise.all(["education.json", "world.json"].map(f => fetch(base + f).then(r => r.json())));
  root.classList.add("edu");

  // ---- timeline ----
  let moveMap = () => {};
  const list = el("ol", "edu-stages");
  const buttons = stages.map((d, i) => {
    const li = el("li");
    schoolColors(li, d);
    const b = el("button", "edu-stage");
    b.type = "button";
    b.setAttribute("aria-pressed", "false");
    if (d.logo) {
      const img = el("img", "edu-logo");
      img.src = base + d.logo;
      img.alt = "";
      b.append(img);
    }
    const text = el("span", "edu-text");
    text.append(el("span", "edu-years", d.years), el("span", "edu-school", d.school),
      el("span", "edu-degree", d.degree), el("span", "edu-city", d.city));
    b.append(text);
    b.addEventListener("click", () => select(i));
    li.append(b);
    list.append(li);
    return b;
  });
  root.append(list);

  function select(i) { // -1 shows the whole path
    buttons.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
    moveMap(i);
  }

  // ---- map ----
  const land = topojson.feature(world, world.objects.countries);
  const W = 460, H = 300;
  const whole = [193, 36, 125]; // center longitude, center latitude, scale
  let view = whole;

  const box = el("div", "edu-map");
  root.append(box);
  const svg = d3.select(box).append("svg").attr("viewBox", `0 0 ${W} ${H}`)
    .attr("role", "group").attr("aria-label", stages.map(d => d.city).join(", "));
  const projection = d3.geoEqualEarth().translate([W / 2, H / 2]).precision(0.5);
  const path = d3.geoPath(projection);
  const landPath = svg.append("path").attr("class", "edu-land");
  const routePath = svg.append("path").attr("class", "edu-route");
  const route = { type: "LineString", coordinates: stages.map(d => [d.lon, d.lat]) };
  const points = svg.selectAll("g").data(stages).join("g").attr("class", "edu-pt")
    .each(function (d) { schoolColors(this, d); })
    .on("click", (event, d) => select(stages.indexOf(d)));
  const dots = points.append("circle").attr("r", 5);
  // labels sit left of the dots in Asia, above them elsewhere
  points.append("text")
    .attr("x", d => d.lon > 0 ? -11 : 0).attr("y", d => d.lon > 0 ? 4 : -13)
    .attr("text-anchor", d => d.lon > 0 ? "end" : "middle").text(d => d.city);

  function draw(v) {
    view = v.slice();
    projection.rotate([-v[0], 0]).center([0, v[1]]).scale(v[2]);
    landPath.attr("d", path(land));
    routePath.attr("d", path(route));
    points.attr("transform", d => `translate(${projection([d.lon, d.lat])})`);
  }
  draw(whole);

  moveMap = i => {
    dots.attr("r", (d, j) => j === i ? 8 : 5);
    const target = i < 0 ? whole : [(stages[i].lon + 360) % 360, stages[i].lat, 480];
    svg.interrupt();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return draw(target);
    const between = d3.interpolateArray(view.slice(), target);
    svg.transition().duration(900).tween("view", () => t => draw(between(t)));
  };

  const all = el("button", "edu-all", "Show whole path");
  all.type = "button";
  all.addEventListener("click", () => select(-1));
  box.append(all);
})();
