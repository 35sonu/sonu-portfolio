// Typed hero headline
const words = ["LLM evaluation", "agentic AI benchmarks", "data analytics", "full-stack AI apps", "RLHF training data"];
const typedEl = document.getElementById("typed");
let wi = 0, ci = words[0].length, del = true;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
function tick() {
  const w = words[wi];
  ci += del ? -1 : 1;
  typedEl.textContent = w.slice(0, ci);
  let t = del ? 40 : 80;
  if (!del && ci === w.length) { del = true; t = 1800; }
  else if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; t = 300; }
  setTimeout(tick, t);
}
if (!reduce) setTimeout(tick, 1800);

// ===== Live terminal =====
const pre = document.getElementById("termText");
const sleep = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
const scenarios = [
  { tab: "benchmark", file: "benchmark-run.log", steps: [
    { cmd: "harbor run --task regex-parser --agent coding-agent" },
    { bar: "building docker image", ms: 900 },
    { out: [["", "→ oracle solution        reward "], ["ok", "1.00"]] },
    { out: [["", "→ NOP baseline           reward "], ["warn", "0.00"]] },
    { count: "→ agent trial 1/3        tests ", from: 0, to: 41, of: 48 },
    { out: [["warn", "⚠ reward-hacking probe: hard-coded output detected"]], wait: 500 },
    { out: [["y", "→ hardening verifier: +12 hidden cases"]] },
    { count: "→ agent trial 3/3        tests ", from: 0, to: 46, of: 48 },
    { out: [["ok", "✓ mean reward 0.62 · difficulty calibrated"]] },
  ]},
  { tab: "rlhf", file: "rlhf-ranking.log", steps: [
    { cmd: "python rank.py --batch 17 --modalities text,image,audio,video" },
    { out: [["dim", "loaded 32 prompt pairs · rubric v4"]] },
    { bar: "ranking responses", ms: 1400 },
    { out: [["", "→ pairs ranked      "], ["k", "32/32"]] },
    { out: [["", "→ hallucinations    "], ["warn", "3 flagged"]] },
    { out: [["", "→ instruction gaps  "], ["y", "2 flagged"]] },
    { count: "→ QA acceptance     ", from: 80, to: 96, suffix: "%" },
    { out: [["ok", "✓ batch exported to preference dataset"]] },
  ]},
  { tab: "wastewise", file: "train-classifier.log", steps: [
    { cmd: "python train.py --model mobilenetv2 --classes 6" },
    { out: [["dim", "found 12,000+ images in 6 classes"]] },
    { epochs: 5 },
    { out: [["", "→ exporting TFLite model ........ "], ["ok", "done"]] },
    { cmd: "python optimize_routes.py --pickups 2232" },
    { bar: "OR-Tools solving VRP", ms: 1200 },
    { out: [["ok", "✓ distance −8.1% vs nearest-stop · 391 km saved"]] },
  ]},
  { tab: "invoice", file: "nl-sql.log", steps: [
    { cmd: "ask \"top 3 vendors by spend last quarter\"" },
    { out: [["dim", "llama-3.3 (groq) → generating SQL…"]], wait: 500 },
    { out: [["k", "SELECT vendor, SUM(amount) AS spend"]] },
    { out: [["k", "FROM invoices WHERE paid_at >= now() - interval '3 months'"]] },
    { out: [["k", "GROUP BY vendor ORDER BY spend DESC LIMIT 3;"]] },
    { bar: "querying Neon Postgres", ms: 700 },
    { out: [["", "  Acme Supplies     ₹4,82,300"]] },
    { out: [["", "  Nova Logistics    ₹3,15,900"]] },
    { out: [["", "  Brightline Tech   ₹2,07,450"]] },
    { out: [["ok", "✓ 3 rows · 41 ms · chart rendered"]] },
  ]},
];

const tabsEl = document.getElementById("termTabs"), fileEl = document.getElementById("termFile"),
      progEl = document.getElementById("termProg"), liveEl = document.querySelector(".live"),
      pauseBtn = document.getElementById("pause"), termCard = document.querySelector(".term");
tabsEl.innerHTML = scenarios.map((s, i) => `<button role="tab" data-i="${i}">${s.tab}</button>`).join("") + `<button role="tab" data-i="shell">shell</button>`;
let run = 0, tcur = 0, auto = true, paused = false;

const line = (parts = []) => {
  const row = document.createElement("div");
  parts.forEach(([c, t]) => { const s = document.createElement("span"); if (c) s.className = c; s.textContent = t; row.appendChild(s); });
  pre.appendChild(row); pre.scrollTop = pre.scrollHeight; return row;
};
const caret = () => { pre.querySelectorAll(".tcur").forEach(c => c.remove()); const c = document.createElement("span"); c.className = "tcur"; pre.lastChild?.appendChild(c); };
const waitPause = async id => { while (paused && id === run) await new Promise(r => setTimeout(r, 120)); };

async function typeCmd(text, id) {
  const row = line([["k", "$ "]]); const s = document.createElement("span"); row.appendChild(s);
  for (const ch of text) { if (id !== run) return; await waitPause(id); s.textContent += ch; caret(); await sleep(18 + Math.random() * 40); }
  await sleep(250);
}

async function playScenario(i) {
  const id = ++run; tcur = i; pre.innerHTML = "";
  [...tabsEl.children].forEach(b => b.classList.toggle("on", b.dataset.i == i));
  const sc = scenarios[i]; fileEl.textContent = sc.file; liveEl.classList.remove("off");
  for (let k = 0; k < sc.steps.length; k++) {
    if (id !== run) return; await waitPause(id);
    const st = sc.steps[k]; progEl.style.width = ((k + 1) / sc.steps.length * 100) + "%";
    if (st.cmd) await typeCmd(st.cmd, id);
    else if (st.bar) {
      const row = line([["", `→ ${st.bar} `], ["bar", ""], ["dim", ""]]);
      for (let p = 0; p <= 20; p++) { if (id !== run) return; await waitPause(id); row.children[1].textContent = "█".repeat(p) + "░".repeat(20 - p); row.children[2].textContent = ` ${p * 5}%`; await sleep(st.ms / 20); }
    } else if (st.count) {
      const row = line([["", st.count], ["k", ""]]);
      for (let v = st.from; v <= st.to; v++) { if (id !== run) return; row.children[1].textContent = v + (st.of ? `/${st.of}` : "") + (st.suffix || ""); await sleep(600 / (st.to - st.from)); }
    } else if (st.epochs) {
      for (let e = 1; e <= st.epochs; e++) {
        if (id !== run) return; await waitPause(id);
        const acc = (0.71 + e * 0.045).toFixed(3), loss = (0.92 - e * 0.13).toFixed(3);
        line([["dim", `epoch ${e}/${st.epochs}  `], ["", "loss "], ["y", loss], ["", "  val_acc "], ["ok", acc]]); await sleep(380);
      }
    } else { line(st.out); await sleep(st.wait || 380); }
    caret();
  }
  liveEl.classList.add("off");
  if (auto) { await sleep(3200); if (id === run && auto) playScenario((i + 1) % scenarios.length); }
}

// Interactive shell
const proj = () => projects.map(p => p.title);
const commands = {
  help: () => [["k", "commands: "], ["", "whoami · skills · projects · experience · education · contact · resume · github · linkedin · run <benchmark|rlhf|wastewise|invoice> · theme · clear · sudo hire sonu"]],
  whoami: () => [["ok", "Sonu Kumar"], ["", " · AI Data Specialist & Data Analyst · B.Tech CSE (AI & DS), CGPA 8.1"]],
  skills: () => [["", "AI: LLM eval, RLHF, Harbor, Groq · Data: Python, SQL, pandas, Power BI · Web: FastAPI, Next.js, React · Cloud: Docker, AWS"]],
  projects: () => [["", proj().map((t, i) => `${i + 1}. ${t}`).join("\n")]],
  experience: () => [["", "Sep–Dec 2026  AI Data Specialist @ Ethara AI\nJun–Sep 2026  Trainee Decision Scientist @ Mu Sigma"]],
  education: () => [["", "B.Tech CSE (AI & DS), G.L. Bajaj ITM (AKTU), 2022–2026 · CGPA 8.1"]],
  contact: () => [["", "work.sonukumar03@gmail.com · linkedin.com/in/sonu-kumar-s3540"]],
  resume: () => { open("assets/Sonu_Kumar_Resume.pdf", "_blank"); return [["ok", "opening résumé…"]]; },
  github: () => { open("https://github.com/35sonu", "_blank"); return [["ok", "opening github.com/35sonu…"]]; },
  linkedin: () => { open("https://www.linkedin.com/in/sonu-kumar-s3540/", "_blank"); return [["ok", "opening LinkedIn…"]]; },
  theme: () => { document.getElementById("theme").click(); return [["ok", "theme toggled"]]; },
  ls: () => [["", "about.md  projects/  experience.log  resume.pdf  contact.txt"]],
  date: () => [["", new Date().toString()]],
  "sudo hire sonu": () => { setTimeout(() => document.getElementById("contact").scrollIntoView({ behavior: "smooth" }), 600); return [["ok", "✓ permission granted. Taking you to the contact form…"]]; },
};
function shellMode() {
  run++; auto = false; tcur = "shell"; liveEl.classList.add("off"); fileEl.textContent = "zsh: interactive";
  [...tabsEl.children].forEach(b => b.classList.toggle("on", b.dataset.i === "shell"));
  progEl.style.width = "0";
}
document.getElementById("termIn").onsubmit = e => {
  e.preventDefault();
  const inp = document.getElementById("termCmd"), raw = inp.value.trim(), cmd = raw.toLowerCase(); inp.value = "";
  if (!raw) return;
  if (tcur !== "shell") { shellMode(); pre.innerHTML = ""; }
  pre.querySelectorAll(".tcur").forEach(c => c.remove());
  line([["k", "$ "], ["", raw]]);
  const m = cmd.match(/^run\s+(\w+)/);
  if (m) { const i = scenarios.findIndex(s => s.tab === m[1]); if (i >= 0) { auto = false; return playScenario(i); } }
  if (cmd === "clear") { pre.innerHTML = ""; return; }
  const out = commands[cmd];
  out ? line(out()) : line([["warn", `command not found: ${raw}`], ["dim", "  (try 'help')"]]);
  caret(); termCard.classList.add("flash"); setTimeout(() => termCard.classList.remove("flash"), 300);
};
document.getElementById("termCmd").addEventListener("focus", () => { if (tcur !== "shell") { shellMode(); line([["dim", "— interactive mode. type 'help' —"]]); caret(); } });

tabsEl.onclick = e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.i === "shell") { shellMode(); pre.innerHTML = ""; line([["dim", "— interactive mode. type 'help' —"]]); caret(); document.getElementById("termCmd").focus(); return; }
  auto = true; paused = false; pauseBtn.textContent = "❚❚"; playScenario(+b.dataset.i);
};
pauseBtn.onclick = () => { paused = !paused; pauseBtn.textContent = paused ? "▶" : "❚❚"; liveEl.classList.toggle("off", paused); };
document.getElementById("replay").onclick = () => { auto = true; paused = false; pauseBtn.textContent = "❚❚"; playScenario(tcur === "shell" ? 0 : tcur); };
// Only animate while visible
new IntersectionObserver(([e]) => { if (tcur !== "shell" && !pauseBtn._user) { paused = !e.isIntersecting; } }).observe(termCard);
pauseBtn.addEventListener("click", () => pauseBtn._user = paused);
playScenario(0);

// Count-up stats
document.querySelectorAll("[data-count]").forEach(el => {
  const end = +el.dataset.count; let n = 0; const step = Math.ceil(end / 40);
  const iv = setInterval(() => { n = Math.min(end, n + step); el.textContent = n; if (n === end) clearInterval(iv); }, 30);
});

// Projects
const gh = r => `https://github.com/35sonu/${r}`;
const projects = [
  { cat: ["ai", "data", "web"], label: "AI · Data · Full-stack", feat: true, title: "Invoice Analytics Platform",
    desc: "A self-service workspace for invoice tracking, vendor spend analysis and cash outflow forecasting, where users can query data in plain English.",
    pts: ["CSV uploads plus a 10,000-row sample dataset across 5+ PostgreSQL tables", "Groq AI (Llama 3.3) for natural-language SQL in the prototype", "Deployed on Vercel, Render and Neon"],
    tags: "Python · SQL · PostgreSQL · Next.js · TypeScript · Express · FastAPI · Prisma · Recharts",
    code: gh("Invoice-Platform"), live: "https://analytics-private-workspace-35sonu.vercel.app/" },
  { cat: ["ai", "web"], label: "Computer vision · Microservices", feat: true, title: "WasteWise: Smart Waste Management",
    desc: "A three-service platform with AI waste sorting, operations dashboards and optimised pickup routes.",
    pts: ["6-class MobileNetV2/TFLite classifier trained on 12,000+ images", "98 REST endpoints and 174 automated tests across 3 Docker services", "OR-Tools routing: 8.1% shorter distance (391 km saved) over 2,232 simulated pickups"],
    tags: "Python · TensorFlow · FastAPI · Node.js · React · PostgreSQL · Docker · OR-Tools",
    code: gh("Smart-Waste-Management"), live: "https://wastewise-web-hkr9.onrender.com/" },
  { cat: ["ai"], label: "LLM evaluation · Ethara AI", title: "Teresa: Agentic AI Benchmark Evaluation",
    desc: "Repository-based benchmarks that test coding agents, with automated verification and failure analysis.",
    pts: ["Analysed coding-agent failures and false positives against functional requirements", "Refined verification checks and documented findings for reproducible benchmarks"],
    tags: "Docker · Harbor · Python · Rubrics · Adversarial testing" },
  { cat: ["web"], label: "Backend · Tracking", title: "Affiliate Postback System",
    desc: "An affiliate postback tracking system with a Node.js backend and a Next.js frontend.",
    pts: ["Records click and conversion postbacks for affiliates", "Dashboard frontend deployed on Vercel"],
    tags: "Node.js · Next.js · JavaScript",
    code: gh("affiliate-postback-system"), live: "https://affiliate-postback-system-henna.vercel.app" },
  { cat: ["data"], label: "Data analysis", title: "Student Performance Analysis",
    desc: "Exploratory analysis of student performance data in Python.",
    pts: ["Data cleaning, EDA and visualisation with pandas and matplotlib"],
    tags: "Python · pandas · matplotlib", code: gh("Student-Performance-Analysis") },
  { cat: ["data"], label: "Scraping", title: "Review Scraper",
    desc: "A Python scraper that collects product reviews into structured data for analysis.",
    pts: ["Extracts reviews into a clean, analysable format"],
    tags: "Python", code: gh("review-scraper") },
  { cat: ["web"], label: "Mobile app", title: "QuoteSpace",
    desc: "A React Native app for browsing and saving quotes.",
    pts: ["Cross-platform mobile UI built with React Native"],
    tags: "React Native · JavaScript", code: gh("QuoteSpace-React-Native-App") },
  { cat: ["web"], label: "Developer tool", title: "Blog API Tester",
    desc: "A TypeScript tool for exercising and testing a blog REST API.",
    pts: ["Sends requests to the blog API endpoints and checks the responses"],
    tags: "TypeScript · REST APIs", code: gh("Blog-API-Tester") },
  { cat: ["web"], label: "Web app", title: "TaskMaster",
    desc: "A modern, responsive to-do list app for organising daily tasks.",
    pts: ["Built with plain HTML, CSS and JavaScript"],
    tags: "HTML · CSS · JavaScript", code: gh("taskmaster-app") },
  { cat: ["web"], label: "Game", title: "Tetris Game",
    desc: "A minimalist falling-blocks puzzle game with right-aligned controls and a clean design.",
    pts: ["Game loop, collision detection and line clearing in vanilla JS"],
    tags: "JavaScript · Canvas", code: gh("Tetris-Game") },
];
const wrap = document.getElementById("projects");
wrap.innerHTML = projects.map(p => `
  <article class="card proj${p.feat ? " feat" : ""}" data-cat="${p.cat.join(" ")}">
    <small>${p.label}</small><h3>${p.title}</h3><p>${p.desc}</p>
    <ul>${p.pts.map(x => `<li>${x}</li>`).join("")}</ul>
    <p class="tags">${p.tags}</p>
    <div class="plinks">${p.live ? `<a href="${p.live}" target="_blank" rel="noopener">Live demo ↗</a>` : ""}${p.code ? `<a href="${p.code}" target="_blank" rel="noopener">Code ↗</a>` : ""}</div>
  </article>`).join("");
document.querySelectorAll(".filters button").forEach(b => b.onclick = () => {
  document.querySelectorAll(".filters button").forEach(x => x.classList.toggle("on", x === b));
  const f = b.dataset.f;
  wrap.querySelectorAll(".proj").forEach(c => c.classList.toggle("hide", f !== "all" && !c.dataset.cat.split(" ").includes(f)));
});

// Reveal on scroll
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
document.querySelectorAll(".reveal").forEach(s => io.observe(s));

// Mobile nav
const burger = document.querySelector(".burger"), links = document.querySelector(".links");
burger.onclick = () => { const o = links.classList.toggle("open"); burger.setAttribute("aria-expanded", o); };
links.querySelectorAll("a").forEach(a => a.onclick = () => links.classList.remove("open"));

// Contact form
const form = document.getElementById("cform"), note = document.getElementById("formNote");
const compose = () => {
  const d = new FormData(form);
  return { subject: `${d.get("reason")}: from ${d.get("name") || "portfolio visitor"}`, body: `${d.get("msg")}\n\n— ${d.get("name")}` };
};
document.getElementById("copyMsg").onclick = async () => {
  const m = compose();
  try { await navigator.clipboard.writeText(`Subject: ${m.subject}\n\n${m.body}`); note.textContent = "Copied. Paste it into any email or DM."; }
  catch { note.textContent = "Couldn't copy. Please select the text and copy it manually."; }
};
form.onsubmit = e => {
  e.preventDefault(); const m = compose();
  location.href = `mailto:work.sonukumar03@gmail.com?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body)}`;
  note.textContent = "Opening your email app…";
};

/* ================= Dynamic layer ================= */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const toast = msg => { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200); };

// Loader
addEventListener("load", () => setTimeout(() => $("#loader").classList.add("done"), 350));
setTimeout(() => $("#loader").classList.add("done"), 2500);

// Theme toggle (remembered)
if (localStorage.theme === "light") document.body.classList.add("light");
$("#theme").onclick = () => { const l = document.body.classList.toggle("light"); localStorage.theme = l ? "light" : "dark"; toast(l ? "Light mode ☀" : "Dark mode ☾"); };

// Scroll progress + active nav link
const prog = $(".progress"), navLinks = $$(".links a[href^='#']");
addEventListener("scroll", () => {
  const h = document.documentElement;
  prog.style.transform = `scaleX(${h.scrollTop / (h.scrollHeight - h.clientHeight)})`;
  let cur = ""; $$("section[id]").forEach(s => { if (scrollY >= s.offsetTop - 140) cur = s.id; });
  navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + cur));
}, { passive: true });

// Cursor glow
const glow = $(".glow");
addEventListener("pointermove", e => { glow.style.transform = `translate(${e.clientX - 260}px,${e.clientY - 260}px)`; }, { passive: true });

// Animated particle network background
(() => {
  const c = $("#bg"), x = c.getContext("2d"); let W, H, pts, mouse = { x: -999, y: -999 };
  const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; const n = Math.min(90, Math.floor(W * H / 16000)); pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 })); };
  size(); addEventListener("resize", size);
  addEventListener("pointermove", e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  (function draw() {
    x.clearRect(0, 0, W, H);
    const light = document.body.classList.contains("light");
    pts.forEach(p => {
      if (!reduce) { p.x += p.vx; p.y += p.vy; }
      if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
      const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (dm < 120) { p.x += (p.x - mouse.x) / dm; p.y += (p.y - mouse.y) / dm; }
      x.fillStyle = light ? "#4d8dff66" : "#a5b4fc66"; x.beginPath(); x.arc(p.x, p.y, 1.6, 0, 7); x.fill();
    });
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
      if (d < 130) { x.strokeStyle = `rgba(${light ? "77,141,255" : "165,180,252"},${(1 - d / 130) * .22})`; x.beginPath(); x.moveTo(pts[i].x, pts[i].y); x.lineTo(pts[j].x, pts[j].y); x.stroke(); }
    }
    requestAnimationFrame(draw);
  })();
})();

// Magnetic buttons
$$(".magnetic").forEach(b => {
  b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; });
  b.addEventListener("pointerleave", () => b.style.transform = "");
});

// Card tilt + spotlight, stagger index
function enhanceCards() {
  document.querySelectorAll("section").forEach(sec => sec.querySelectorAll(".card").forEach((c, i) => c.style.setProperty("--i", i)));
  $$(".card").forEach(c => {
    if (c._t) return; c._t = 1;
    c.addEventListener("pointermove", e => {
      const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.style.setProperty("--mx", px * 100 + "%"); c.style.setProperty("--my", py * 100 + "%");
      if (!reduce && !c.closest(".modal")) c.style.transform = `perspective(900px) rotateX(${(.5 - py) * 6}deg) rotateY(${(px - .5) * 6}deg) translateY(-3px)`;
    });
    c.addEventListener("pointerleave", () => c.style.transform = "");
  });
}

// Project case studies in a modal
const cases = {
  "Invoice Analytics Platform": { problem: "Finance teams need to see vendor spend and future cash outflow, but most people can't write SQL.", approach: ["Designed 5+ relational PostgreSQL tables with Prisma", "Express/FastAPI APIs for CSV upload, aggregation and forecasting", "Groq-hosted Llama 3.3 turns plain-English questions into SQL", "Recharts dashboards in a Next.js + TypeScript frontend"], result: ["Public workspace with a 10,000-row sample dataset", "Deployed across Vercel (web), Render (API) and Neon (DB)"] },
  "WasteWise: Smart Waste Management": { problem: "Cities collect waste on fixed routes and residents don't know how to sort it.", approach: ["Trained a MobileNetV2 classifier (6 classes, 12,000+ images) and exported to TFLite", "3 Dockerised services: FastAPI ML, Node.js API, React dashboard", "Vehicle routing with Google OR-Tools under capacity and time constraints"], result: ["8.1% shorter routes, 391 km saved over 2,232 simulated pickups and 140 area-days", "98 documented endpoints and 174 automated tests"] },
  "Teresa: Agentic AI Benchmark Evaluation": { problem: "Benchmarks for coding agents are only useful if passing them really means the task was solved.", approach: ["Turned real repository issues into tasks with tests, reference solutions and reward rubrics", "Ran agents in Docker/Harbor and compared against Oracle and NOP baselines", "Probed for reward hacking and added hidden test cases"], result: ["Reproducible, harder-to-game benchmarks with documented failure analyses"] },
};
const modal = $("#modal"), mBody = $("#mBody");
function openProject(p) {
  const cs = cases[p.title];
  mBody.innerHTML = `<small class="lbl">${p.label}</small><h3 id="mTitle">${p.title}</h3><p style="color:var(--mute);margin-top:8px">${p.desc}</p>
    ${cs ? `<h4>The problem</h4><p style="color:var(--mute)">${cs.problem}</p><h4>What I built</h4><ul>${cs.approach.map(a => `<li>${a}</li>`).join("")}</ul><h4>Results</h4><ul>${cs.result.map(a => `<li>${a}</li>`).join("")}</ul>`
         : `<h4>Highlights</h4><ul>${p.pts.map(a => `<li>${a}</li>`).join("")}</ul>`}
    <p class="tags" style="font:12px JetBrains Mono,monospace;color:var(--cyan);margin-top:18px">${p.tags}</p>
    <div class="ctas small">${p.live ? `<a class="btn primary" href="${p.live}" target="_blank" rel="noopener">Live demo ↗</a>` : ""}${p.code ? `<a class="btn" href="${p.code}" target="_blank" rel="noopener">View code ↗</a>` : ""}</div>`;
  modal.hidden = false; document.body.style.overflow = "hidden"; $("#mClose").focus();
}
const closeModal = () => { modal.hidden = true; document.body.style.overflow = ""; };
$("#mClose").onclick = closeModal;
modal.onclick = e => { if (e.target === modal) closeModal(); };
addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) closeModal(); });
$$(".proj").forEach((card, i) => {
  card.insertAdjacentHTML("beforeend", `<p class="more">Click for details →</p>`);
  card.tabIndex = 0;
  card.addEventListener("click", e => { if (!e.target.closest("a")) openProject(projects[i]); });
  card.addEventListener("keydown", e => { if (e.key === "Enter") openProject(projects[i]); });
});
// Re-animate cards when filtering
$$(".filters button").forEach(b => b.addEventListener("click", () => {
  let k = 0; wrap.querySelectorAll(".proj:not(.hide)").forEach(c => { c.style.animation = "none"; c.offsetHeight; c.style.animation = ""; c.style.setProperty("--i", k++); });
}));
enhanceCards();

// Eval playground
const responses = {
  a: "Route optimisation cut travel distance by 8.1%, saving 391 km across 2,232 simulated pickups.",
  b: "The routing saved about 10% fuel and roughly 400 km, which will cut city emissions by a third next year.",
};
const truth = { a: { acc: 1, grd: 1, cmp: 1, cls: 1 }, b: { acc: 0, grd: 0, cmp: 0, cls: 1 } };
let cur = "a";
const respEl = $("#resp");
function typeResp(t) { respEl.textContent = ""; let i = 0; clearInterval(respEl._iv); respEl._iv = setInterval(() => { respEl.textContent = t.slice(0, ++i); if (i >= t.length) clearInterval(respEl._iv); }, reduce ? 0 : 14); }
function resetJudge() { $$(".chk input").forEach(c => c.checked = false); $("#score").textContent = "–"; $("#arc").style.strokeDashoffset = 100.5; $("#vtext").textContent = "Tick the rubric items, then run the judge."; }
$$(".tabs button").forEach(b => b.onclick = () => { $$(".tabs button").forEach(x => x.classList.toggle("on", x === b)); cur = b.dataset.r; typeResp(responses[cur]); resetJudge(); });
typeResp(responses.a);
$("#judge").onclick = () => {
  const picks = $$(".chk input"), score = picks.filter(c => c.checked).length;
  const agree = picks.filter(c => +c.checked === truth[cur][c.dataset.k]).length;
  $("#score").textContent = `${score}/4`;
  $("#arc").style.strokeDashoffset = 100.5 * (1 - score / 4);
  $("#arc").style.stroke = score >= 3 ? "var(--cyan)" : score >= 2 ? "var(--peri)" : "var(--coral)";
  const hint = cur === "b" ? "Response B adds facts the source doesn't have (fuel, emissions) and gets the numbers wrong." : "Response A matches the source exactly and answers both parts.";
  $("#vtext").innerHTML = `Your score: <b>${score}/4</b>. You agree with my reference grading on <b>${agree}/4</b> rubric items.<br>${hint}`;
  toast(agree === 4 ? "Perfect match with the reference judge 🎯" : "Judged! Compare with the reference notes.");
};

// Copy email on click-and-hold of email links (handy on desktop)
$$("a[href^='mailto:']").forEach(a => a.addEventListener("contextmenu", e => { e.preventDefault(); navigator.clipboard?.writeText("work.sonukumar03@gmail.com"); toast("Email copied 📋"); }));
