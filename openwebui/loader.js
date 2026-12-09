/* petfile: a tiny pet on Open WebUI's message box.  https://github.com/fly-die/petfile
   Open WebUI loads /static/loader.js on every page (its stock file is empty). This file adds one small
   element next to the message box, draws your pet from /static/pet.txt, and does nothing else: it sends
   nothing anywhere and reads none of your chats. Remove it with ./uninstall. */
(() => {
  if (window.__petfile) return;
  window.__petfile = true;

  const css = `
#petfile { position:absolute; right:28px; top:-37px; width:36px; height:36px; z-index:1; cursor:pointer;
  background:0 0 / 400% 100% no-repeat; image-rendering:pixelated; transform-origin:50% 100%;
  animation:petfile-idle 6s step-end infinite; }
#petfile[data-state="busy"] { animation:petfile-busy .5s step-end infinite; }
#petfile[data-state="sleep"] { animation:petfile-sleep 4s ease-in-out infinite; background-position:33.333% 0; }
#petfile[data-state="sleep"]::after { content:"z"; position:absolute; right:-7px; top:-6px;
  font:10px ui-monospace,monospace; opacity:.6; animation:petfile-z 4s ease-in-out infinite; }
#petfile[data-move="hop"] { animation:petfile-hop .55s cubic-bezier(.3,.6,.4,1) 1, petfile-idle 6s step-end infinite; }
#petfile[data-move="spin"] { animation:petfile-spin .7s cubic-bezier(.3,.6,.4,1) 1, petfile-idle 6s step-end infinite; }
#petfile[data-move="wiggle"] { animation:petfile-wiggle .6s ease-in-out 1, petfile-idle 6s step-end infinite; }
@keyframes petfile-idle { 0%,100% { background-position:0 0 } 28% { background-position:66.667% 0 } 36% { background-position:0 0 }
  58% { background-position:100% 0 } 66% { background-position:0 0 } 90% { background-position:33.333% 0 } 93% { background-position:0 0 } }
@keyframes petfile-busy { 0%,100% { background-position:66.667% 0 } 50% { background-position:100% 0 } }
@keyframes petfile-sleep { 0%,100% { transform:scale(1,1) } 50% { transform:scale(1.05,.93) } }
@keyframes petfile-z { 0%,100% { opacity:0; transform:translateY(3px) } 50% { opacity:.7; transform:translateY(-3px) } }
@keyframes petfile-hop { 0% { transform:translateY(0) scale(1.12,.84) } 40% { transform:translateY(-14px) scale(.94,1.08) }
  75% { transform:translateY(0) scale(1.08,.9) } 100% { transform:none } }
@keyframes petfile-spin { 0% { transform:translateY(0) rotate(0) scale(1.1,.86); transform-origin:50% 60% }
  50% { transform:translateY(-18px) rotate(200deg); transform-origin:50% 60% }
  85% { transform:translateY(0) rotate(360deg) scale(1.06,.92); transform-origin:50% 60% }
  100% { transform:rotate(360deg); transform-origin:50% 60% } }
@keyframes petfile-wiggle { 0%,100% { transform:rotate(0) } 20% { transform:rotate(-13deg) } 40% { transform:rotate(11deg) }
  60% { transform:rotate(-8deg) } 80% { transform:rotate(5deg) } }
@media (prefers-reduced-motion: reduce) { #petfile, #petfile::after { animation:none !important; } }`;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  // the pet is a real element, so only a click on the pet itself counts
  const MOVES = ["hop", "spin", "wiggle"];
  let last = -1;
  const pet = document.createElement("div");
  pet.id = "petfile";
  pet.addEventListener("mousedown", (e) => { e.preventDefault(); e.stopPropagation(); });
  pet.addEventListener("click", (e) => {
    e.preventDefault(); e.stopPropagation();
    if (pet.dataset.move) return;
    let i;
    do { i = Math.floor(Math.random() * MOVES.length); } while (i === last);
    last = i;
    pet.dataset.move = MOVES[i];
  });
  pet.addEventListener("animationend", (e) => {
    if (/petfile-(hop|spin|wiggle)/.test(e.animationName)) delete pet.dataset.move;
  });

  // draw the pet (and today's costume) from pet.txt; try another day with localStorage.petDate = "1224"
  const dress = async () => {
    try {
      const res = await fetch("/static/pet.txt", { cache: "no-cache" });
      if (!res.ok) return;
      const color = {}, grid = [], top = [], face = [];
      const now = new Date();
      const md = Number(localStorage.petDate || (now.getMonth() + 1) * 100 + now.getDate());
      const ymd = now.getFullYear() * 10000 + md;
      let take = 0, target = null, worn = false, hit = false;
      for (const raw of (await res.text()).split("\n")) {
        const line = raw.replace(/\r$/, "");
        if (take > 0) { if (target) target.push(line); take--; continue; }
        if (!line || line.startsWith("#")) continue;
        const [key, a, b] = line.trim().split(/\s+/);
        if (key === "color" && /^[a-z]$/.test(a) && /^[0-9a-fA-F]{6}$/.test(b)) color[a] = "#" + b;
        else if (key === "grid") { target = grid; take = 12; }
        else if (key === "sad") { target = null; take = 4; }
        else if (key === "top") { target = hit ? top : null; take = 4; }
        else if (key === "face") { target = hit ? face : null; take = 2; }
        else if (key === "costume" && b) {
          hit = !worn && b.split(",").some((r) => {
            const [from, to] = r.split("-").map(Number);
            return r.length > 9 ? ymd >= from && ymd <= to : from <= to ? md >= from && md <= to : md >= from || md <= to;
          });
          if (hit) worn = true;
        }
      }
      if (grid.length !== 12) return;
      if (top.length === 4) grid.splice(0, 4, ...top);
      if (face.length === 2) grid.splice(7, 2, ...face);
      const rows = grid.map((r) => r.padEnd(12, ".").slice(0, 12));
      const body = (rows[7].match(/[^.d]/) || ["."])[0];
      const sway = (by) => rows.map((row, y) => (y > 2 ? row : by > 0 ? "." + row.slice(0, -1) : row.slice(1) + "."));
      const frames = [rows, rows.map((row, y) => (y === 7 ? row.replaceAll("d", body) : row)), sway(1), sway(-1)];
      let rects = "";
      frames.forEach((g, n) => g.forEach((row, y) => [...row].forEach((ch, x) => {
        if (color[ch]) rects += `<rect x='${n * 12 + x}' y='${y}' width='1' height='1' fill='${color[ch]}'/>`;
      })));
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 12' shape-rendering='crispEdges'>${rects}</svg>`;
      pet.style.backgroundImage = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
    } catch {
      // no pet file, no pet
    }
  };
  dress();
  setInterval(dress, 3600000);

  // keep the pet on the current message box; notice when an answer is streaming
  const place = () => {
    const box = document.getElementById("message-input-container");
    if (box && pet.parentElement !== box) {
      if (getComputedStyle(box).position === "static") box.style.position = "relative";
      box.appendChild(pet);
    }
  };
  const SLEEP_AFTER = 180000;
  let streamStart = 0, streamLast = 0, active = Date.now();
  for (const type of ["pointermove", "pointerdown", "keydown", "wheel"]) {
    addEventListener(type, () => { active = Date.now(); }, { passive: true, capture: true });
  }
  new MutationObserver((list) => {
    place();
    for (const m of list) {
      const el = m.target.nodeType === 1 ? m.target : m.target.parentElement;
      if (el && el.closest(".chat-assistant")) {
        const now = Date.now();
        if (now - streamLast > 900) streamStart = now;
        streamLast = now;
        break;
      }
    }
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  place();
  setInterval(() => {
    const now = Date.now();
    const busy = now - streamLast < 900 && streamLast - streamStart > 700;
    if (busy) active = now;
    const state = busy ? "busy" : now - active > SLEEP_AFTER ? "sleep" : "";
    if ((pet.dataset.state || "") !== state) {
      if (state) pet.dataset.state = state; else delete pet.dataset.state;
    }
  }, 300);
})();
