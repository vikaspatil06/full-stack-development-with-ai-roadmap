/* Build script for the multi-page Full Stack + AI study site.
   Reads data/ (original MODULES+EXTRA, new lesson batches, YouTube link JSONs),
   merges + renumbers to 150 lessons across 14 modules, and writes:
   index.html, modules/*.html, lessons/*.html, assets/js/data.js, assets/css/style.css.
   Run: node build.js   (from ~/workspace/full-stack-ai-roadmap/)
   Node only: exec file writes are blocked for python/bash in this sandbox, Node fs works. */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = __dirname;
const DATA = path.join(ROOT, 'data');

function load(name) { return JSON.parse(fs.readFileSync(path.join(DATA, name), 'utf8')); }
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function fail(msg) { console.error('BUILD FAIL: ' + msg); process.exit(1); }

/* ---------------- inputs ---------------- */
const orig = load('original-modules.json');
const MODULES0 = orig.MODULES, EXTRA = orig.EXTRA;
const batchA = load('new-lessons-batch-a.json');
const batchB = load('new-lessons-batch-b.json');
const ytP1 = load('youtube-links-part1-0-2.json');
const ytP2 = load('youtube-links-part2-3-5.json');
const ytP3 = load('youtube-links-part3-6-8.json');
const ytBas = load('youtube-links-basics.json');
const ytDeep = load('youtube-links-new-deep.json');
const dsaData = load('dsa-lessons.json');
const ytDsa = load('youtube-links-dsa.json');
const batchC = load('new-lessons-batch-c.json');
const ytBatchC = load('youtube-links-batch-c.json');
const ytFixes = load('youtube-links-fixes.json');
const batchD = load('new-lessons-batch-d.json'); /* Module P — Bio-Rad patent landscape (8) */
const batchE = load('new-lessons-batch-e.json'); /* Module S6 — Distributed Systems + IoT (10) */
const batchF = load('new-lessons-batch-f.json'); /* Module S6 — academic AI (5) */
const ytBatchD = load('youtube-links-batch-d.json');
const ytBatchE = load('youtube-links-batch-e.json');

/* ---------------- renumbering (original id -> new id, verified by title) ---------------- */
const RENUMBER = {
  '0.1': '0.1', '0.2': '0.4', '0.3': '0.5', '0.4': '0.10',
  '1.1': '1.1', '1.2': '1.4', '1.3': '1.7', '1.4': '1.9',
  '2.1': '2.1', '2.2': '2.3', '2.3': '2.6', '2.4': '2.10',
  '3.1': '3.1', '3.2': '3.2', '3.3': '3.4', '3.4': '3.6',
  '4.1': '4.1', '4.2': '4.2', '4.3': '4.4', '4.4': '4.9',
  '5.1': '5.1', '5.2': '5.3', '5.3': '5.5', '5.4': '5.9', '5.5': '5.7', '5.6': '5.10',
  '6.1': '6.1', '6.2': '6.3', '6.3': '6.5',
  '7.1': '7.1', '7.2': '7.3', '7.3': '7.5', '7.4': '7.8',
  '8.1': '8.1', '8.2': '8.3', '8.3': '8.6', '8.4': '8.8'
};
const EXPECTED_TITLE = {
  '0.1': 'How a Web Page Loads', '0.2': 'Semantic HTML & Page Structure',
  '0.3': 'CSS: Box Model, Variables & Themes', '0.4': 'JavaScript Basics & the DOM',
  '1.1': 'ES6+ Essentials', '1.2': 'Async JavaScript & Fetch',
  '1.3': 'State & Data-Driven Rendering', '1.4': 'React Fundamentals',
  '2.1': 'Python Core, Written Properly', '2.2': 'OOP in Python',
  '2.3': 'Generators, JSON & File Pipelines', '2.4': 'NumPy & Pandas Basics',
  '3.1': 'Node.js & the Event Loop', '3.2': 'Express: Routing & Middleware',
  '3.3': 'REST API Design & Validation', '3.4': 'Protecting Your API: Rate Limits, Caps & Secrets',
  '4.1': 'Firebase Authentication', '4.2': 'Firestore Data Modelling',
  '4.3': 'Sync & Merge Rules', '4.4': 'Security Rules + the SQL Contrast',
  '5.1': 'How LLMs Actually Work', '5.2': 'Calling the Gemini API',
  '5.3': 'Prompt Engineering Patterns', '5.4': 'Reliability: Failover, Key Rotation & Cost',
  '5.5': 'Embeddings & RAG', '5.6': 'Guardrails & Evals',
  '6.1': 'WebAssembly & Pyodide', '6.2': 'CodeMirror: Building a Real Code Editor',
  '6.3': 'Mermaid: Diagrams as Data',
  '7.1': 'Kotlin for JS/Python Developers', '7.2': 'Jetpack Compose UI',
  '7.3': 'ViewModel, Navigation & Coroutines', '7.4': 'Firebase on Android & Chaquopy',
  '8.1': 'Git Workflows', '8.2': 'GitHub Actions CI',
  '8.3': 'Hosting Models: Render, Pages & AWS Concepts', '8.4': 'Secrets, Security Posture & Analytics'
};

/* ---------------- module definitions ---------------- */
const WEEKS = {
  B: 'Weeks 1–2 • 9 – 22 Dec', D: 'Weeks 1–20 • 9 Dec – 27 Apr',
  S6: 'Weeks 2–4 • 16 Dec – 3 Jan',
  P: 'Weeks 4–7 • 30 Dec – 26 Jan',
  M0: 'Weeks 6–7 • 13 – 26 Jan',
  M1: 'Weeks 8–10 • 27 Jan – 16 Feb', M2: 'Weeks 11–12 • 17 Feb – 2 Mar',
  M3: 'Weeks 13–15 • 3 – 23 Mar', M4: 'Weeks 16–17 • 24 Mar – 6 Apr',
  M5: 'Weeks 18–20 • 7 – 27 Apr', M6: 'Week 21 • 28 Apr – 4 May',
  M7: 'Weeks 22–24 • 5 – 25 May', M8: 'Weeks 25–27 • 26 May – 15 Jun',
  M9: 'Weeks 28–30 • 16 Jun – 6 Jul'
};
const MODULE_ORDER = ['B', 'D', 'M0', 'M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'S6', 'P'];
const MODULES = [];
MODULES.push({
  key: 'B', id: 'B', badge: 'B', cat: 'basics', track: 'basics',
  title: 'Basics — Start From Zero',
  desc: 'True-beginner foundations: HTML, CSS and JavaScript from a blank file, Python from zero, Git and VS Code. No prior knowledge assumed — if you have never written a line of code, start here.',
  meta: [WEEKS.B, 'Skills: HTML • CSS • JS • Python • Git • VS Code']
});
MODULES.push({
  key: 'D', id: 'D', badge: 'D', cat: 'dsa', track: 'dsa',
  title: 'DSA — Data Structures & Algorithms',
  desc: 'The interview filter. Patterns, not memorization: complexity, arrays, strings, recursion, linked lists, stacks, trees, heaps, graphs and DP — on Striver’s A2Z sheet with LeetCode practice, a mistake log, spaced re-solves and a Sunday contest. Runs daily alongside the full-stack track.',
  meta: [WEEKS.D, 'Spine: Striver A2Z • Practice: LeetCode']
});
for (const m of MODULES0) {
  const key = 'M' + m.id;
  MODULES.push({
    key: key, id: key, badge: m.badge, cat: m.cat,
    track: key === 'M4' ? 'database' : key === 'M7' ? 'android' : key === 'M5' ? 'ai' : key === 'M8' ? 'devops' : m.cat,
    title: m.title, desc: m.desc,
    meta: [WEEKS[key], m.meta[1]]
  });
}
MODULES.push({
  key: 'M9', id: 'M9', badge: '9', cat: 'industry', track: 'industry',
  title: 'M9 — Industry Add-Ons',
  desc: 'The industry layer on top of the Skillzify stack: React hooks, TypeScript, SQL deep, Vitest/Jest testing, system design for interviews, AWS basics, Docker Compose, Next.js, WebSockets and web performance. The tools job descriptions ask for, sequenced after the core stack.',
  meta: [WEEKS.M9, 'Skills: React • TypeScript • SQL • AWS • Next.js • Testing']
});
MODULES.push({
  key: 'S6', id: 'S6', badge: 'S6', cat: 'sem6', track: 'sem6',
  title: 'Sem 6 — College Pre-Study',
  desc: 'Pre-study for Semester 6 (college starts Mon 4 Jan 2027), front-loaded into December: Distributed Systems and Resource Management (transparency, logical clocks, consistency, Raft/Paxos, MapReduce), Internet of Things (architecture, sensors, MQTT/CoAP/LoRaWAN, edge vs cloud, security), and academic Artificial Intelligence (agents & PEAS, search incl. A*, logic, Bayesian networks, ML/NLP basics — the theory under Module 5). No exact syllabus yet, so standard topic coverage.',
  meta: [WEEKS.S6, 'Subjects: Distributed Systems • IoT • AI']
});
MODULES.push({
  key: 'P', id: 'P', badge: 'P', cat: 'project', track: 'project',
  title: 'Bio-Rad Project — Patent Landscape',
  desc: 'The learning track for the Bio-Rad mentored project (SRJ-202610-6218): build a patent landscape and white-space finder for a medical-device area. Patent basics and data sources, collecting with Python, cleaning with pandas, TF-IDF text mining, clustering with scikit-learn, trend and white-space scoring, and a Streamlit dashboard. Studied Dec–Jan, alongside the project itself.',
  meta: [WEEKS.P, 'Skills: patents • pandas • TF-IDF • Streamlit']
});
const MODULE_BY_KEY = {};
for (const m of MODULES) MODULE_BY_KEY[m.key] = m;

/* track per lesson id prefix (task spec) */
function trackFor(id) {
  if (id.indexOf('D.') === 0) return 'dsa';
  if (id.indexOf('P.') === 0) return 'project';
  if (id.indexOf('S6.') === 0) return 'sem6';
  if (id.indexOf('B.') === 0) {
    const n = parseInt(id.slice(2), 10);
    if (n <= 6) return 'frontend';
    if (n <= 8) return 'backend';
    return 'devops';
  }
  const mod = id.split('.')[0];
  if (mod === '0' || mod === '1' || mod === '6') return 'frontend';
  if (mod === '2' || mod === '3') return 'backend';
  if (mod === '4') return 'database';
  if (mod === '5') return 'ai';
  if (mod === '7') return 'android';
  if (mod === '9') return 'industry';
  return 'devops';
}
function moduleKeyFor(id) {
  if (id.indexOf('D.') === 0) return 'D';
  if (id.indexOf('B.') === 0) return 'B';
  if (id.indexOf('P.') === 0) return 'P';
  if (id.indexOf('S6.') === 0) return 'S6';
  return 'M' + id.split('.')[0];
}
function fileFor(id) { return id.replace('.', '-').toLowerCase() + '.html'; }

/* ---------------- YouTube maps ---------------- */
/* original videos by OLD id */
const ytByOld = {};
for (const v of [].concat(ytP1, ytP2, ytP3)) ytByOld[v.id] = { url: v.youtube_url, title: v.video_title, channel: v.channel };
const ytBasicsById = {};
for (const v of ytBas) ytBasicsById[v.id] = { url: v.youtube_url, title: v.video_title, channel: v.channel };

/* resolved video by NEW lesson id: {url, title, channel, sharedWith|null} */
const ytByNew = {};
/* originals: old id -> new id */
for (const m of MODULES0) {
  for (const l of m.lessons) {
    const oldId = l.id;
    if (l.t !== EXPECTED_TITLE[oldId]) fail('original title mismatch for ' + oldId + ': got ' + JSON.stringify(l.t));
    const v = ytByOld[oldId];
    if (!v) fail('no original YouTube video for old id ' + oldId);
    ytByNew[RENUMBER[oldId]] = { url: v.url, title: v.title, channel: v.channel, sharedWith: null };
  }
}
/* new lessons: direct url first, else shared resolution */
const DROP = { '4.9': true, '5.10': true, '8.8': true }; /* batch-B duplicates of originals */
const newLessons = [];
for (const L of batchA.lessons.concat(batchB.lessons)) {
  if (DROP[L.id]) { console.log('DROP duplicate batch lesson ' + L.id + ' ' + JSON.stringify(L.t)); continue; }
  newLessons.push(L);
}
/* DSA videos (research) — merged into the author file, never invented */
const ytDsaById = {};
for (const v of ytDsa) ytDsaById[v.id] = { url: v.youtube_url, title: v.video_title, channel: v.channel };
if (Object.keys(ytDsaById).length !== 12) fail('expected 12 DSA videos, got ' + Object.keys(ytDsaById).length);
/* batch C videos (research) — keyed by lesson id, never invented */
const ytBatchCById = {};
for (const v of ytBatchC) ytBatchCById[v.id] = { url: v.youtube_url, title: v.video_title, channel: v.channel };
if (Object.keys(ytBatchCById).length !== 22) fail('expected 22 batch-C videos, got ' + Object.keys(ytBatchCById).length);
/* direct videos from batches (incl. Basics) */
for (const L of newLessons) {
  if (L.youtube_url) {
    ytByNew[L.id] = { url: L.youtube_url, title: L.video_title || '', channel: L.channel || '', sharedWith: null };
  }
}
/* cross-check Basics against the basics JSON */
for (const L of newLessons) {
  if (L.id.indexOf('B.') === 0) {
    const b = ytBasicsById[L.id];
    if (!b) fail('no basics video for ' + L.id);
    if (b.url !== L.youtube_url) fail('basics URL mismatch for ' + L.id);
  }
}
/* shared resolution. NOTE: batch 4.6 says yt_shared_with "4.4", but the deep-links JSON
   explicitly documents the target as the ORIGINAL 4.4 video (Philipp Lackner security
   rules), renumbered to 4.9 in the new scheme. "4.4" in the batch is old numbering.
   Resolving 4.6 -> 4.9 (new) is the documented intent; every other shared_with agrees
   between batch and deep JSON in new numbering. */
const SHARED_OVERRIDE = { '4.6': '4.9' };
function resolveShared(id, target) {
  const seen = [id];
  let cur = target;
  while (true) {
    if (seen.indexOf(cur) !== -1) fail('shared-video cycle at ' + id + ' -> ' + cur);
    seen.push(cur);
    const v = ytByNew[cur];
    if (!v) fail('shared target ' + cur + ' has no video (for lesson ' + id + ')');
    if (!v.sharedWith) return { url: v.url, title: v.title, channel: v.channel, sharedWith: cur };
    cur = v.sharedWith;
  }
}
for (const L of newLessons) {
  if (!L.youtube_url) {
    if (!L.yt_shared_with) fail('new lesson ' + L.id + ' has neither youtube_url nor yt_shared_with');
    const target = SHARED_OVERRIDE[L.id] || L.yt_shared_with;
    if (SHARED_OVERRIDE[L.id]) console.log('SHARED OVERRIDE ' + L.id + ': batch says ' + L.yt_shared_with + ', deep JSON says ' + target + ' — using ' + target);
    ytByNew[L.id] = resolveShared(L.id, target);
  }
}
/* batch C videos: direct from the research file */
for (const L of batchC.lessons) {
  const v = ytBatchCById[L.id];
  if (!v || !v.url) fail('no batch-C video for ' + L.id);
  ytByNew[L.id] = { url: v.url, title: v.title, channel: v.channel, sharedWith: null };
}
/* batch D/E videos (research) — keyed by lesson id, never invented */
const ytBatchDById = {};
for (const v of ytBatchD) ytBatchDById[v.id] = { url: v.youtube_url, title: v.video_title, channel: v.channel };
if (Object.keys(ytBatchDById).length !== 8) fail('expected 8 batch-D videos, got ' + Object.keys(ytBatchDById).length);
const ytBatchEById = {};
for (const v of ytBatchE) ytBatchEById[v.id] = { url: v.youtube_url, title: v.video_title, channel: v.channel };
if (Object.keys(ytBatchEById).length !== 15) fail('expected 15 batch-E videos, got ' + Object.keys(ytBatchEById).length);
for (const L of batchD.lessons.concat(batchE.lessons, batchF.lessons)) {
  const v = ytBatchDById[L.id] || ytBatchEById[L.id];
  if (!v || !v.url) fail('no batch-D/E video for ' + L.id);
  ytByNew[L.id] = { url: v.url, title: v.title, channel: v.channel, sharedWith: null };
}

/* ---------------- mastery ---------------- */
const MASTERY = {};
for (const src of [batchA.mastery, batchB.mastery, dsaData.mastery, batchC.mastery, batchD.mastery, batchE.mastery, batchF.mastery]) {
  for (const k of Object.keys(src)) MASTERY[k] = src[k];
}
for (const key of MODULE_ORDER) {
  if (!MASTERY[key] || MASTERY[key].length !== 3) fail('mastery missing/not 3 points for ' + key);
}

/* ---------------- assemble the 150 lessons ---------------- */
function splitBody(body) {
  /* returns {readHtml, pres:[inner html of each <pre>...</pre>]} */
  const pres = [];
  const readHtml = body.replace(/<pre>([\s\S]*?)<\/pre>/g, function (m, inner) {
    pres.push(inner);
    return '<p class="code-ref">▸ Code example — see the <a href="#code">Code section</a> below.</p>';
  });
  return { readHtml: readHtml, pres: pres };
}
function subtopicsFrom(html) {
  const out = [];
  const re = /<h4>([\s\S]*?)<\/h4>/g;
  let m;
  while ((m = re.exec(html)) !== null) out.push(m[1].replace(/<[^>]+>/g, '').trim());
  return out;
}
function readWithIdsAndRefs(readHtml, ytUrl) {
  /* add id="sub-N" to each <h4> and a small YouTube-reference link after it */
  let n = 0;
  return readHtml.replace(/<h4>([\s\S]*?)<\/h4>/g, function (m, inner) {
    n++;
    return '<h4 id="sub-' + n + '">' + inner + '</h4>' +
      '<p class="sub-yt"><a href="' + esc(ytUrl) + '" target="_blank" rel="noopener">▶ YouTube reference — the video for this lesson</a></p>';
  });
}

const LESSONS = [];
/* originals (renumbered) */
for (const m of MODULES0) {
  for (const l of m.lessons) {
    const oldId = l.id;
    const newId = RENUMBER[oldId];
    const extra = EXTRA[oldId] || null;
    const isM0M2 = (m.id === 0 || m.id === 1 || m.id === 2);
    LESSONS.push({
      id: newId, oldId: oldId, source: 'original',
      title: l.t, sub: l.sub, mins: l.mins, goal: l.goal, body: l.body,
      task: l.task, checks: l.checks,
      interview: isM0M2 ? (extra ? extra.i : null) : (l.interview || null),
      mistakes: isM0M2 ? (extra ? extra.m : null) : null
    });
  }
}
/* new lessons (after drops) */
for (const L of newLessons) {
  if (moduleKeyFor(L.id) !== L.module) fail('new lesson ' + L.id + ' module field is ' + L.module);
  LESSONS.push({
    id: L.id, oldId: null, source: 'new',
    title: L.t, sub: L.sub, mins: L.mins, goal: L.goal, body: L.body,
    task: L.task, checks: L.checks, interview: L.interview || null, mistakes: null
  });
}
/* DSA lessons (Module D) — YouTube URLs come from the research file, never the author */
if (!dsaData.lessons || dsaData.lessons.length !== 12) fail('expected 12 DSA lessons, got ' + (dsaData.lessons ? dsaData.lessons.length : 0));
for (const L of dsaData.lessons) {
  if (L.module !== 'D' || moduleKeyFor(L.id) !== 'D') fail('DSA lesson ' + L.id + ' module field is ' + L.module);
  if (!L.cards || L.cards.length < 4 || L.cards.length > 6) fail('DSA lesson ' + L.id + ' cards != 4-6');
  if (!L.striver || !L.striver.url || !L.leetcode || L.leetcode.length < 3 || L.leetcode.length > 5) fail('DSA lesson ' + L.id + ' missing striver/leetcode links');
  const v = ytDsaById[L.id];
  if (!v) fail('no DSA video for ' + L.id);
  if (L.youtube_url && L.youtube_url !== v.url) fail('DSA URL mismatch for ' + L.id);
  ytByNew[L.id] = { url: v.url, title: v.title, channel: v.channel, sharedWith: null };
  LESSONS.push({
    id: L.id, oldId: null, source: 'dsa',
    title: L.t, sub: L.sub, mins: L.mins, goal: L.goal, body: L.body,
    task: L.task, checks: L.checks, interview: L.interview || null, mistakes: null,
    cards: L.cards, striver: L.striver, leetcode: L.leetcode
  });
}
/* batch C lessons (Nov 2026 round): M9 industry add-ons, DSA patterns, depth singles */
if (!batchC.lessons || batchC.lessons.length !== 22) fail('expected 22 batch-C lessons, got ' + (batchC.lessons ? batchC.lessons.length : 0));
for (const L of batchC.lessons) {
  if (moduleKeyFor(L.id) !== L.module) fail('batch-C lesson ' + L.id + ' module field is ' + L.module);
  if (!L.cards || L.cards.length !== 6) fail('batch-C lesson ' + L.id + ' cards != 6');
  if (L.id.indexOf('D.') === 0 && (!L.striver || !L.striver.url || !L.leetcode || L.leetcode.length !== 5)) fail('batch-C DSA lesson ' + L.id + ' missing striver/leetcode links');
  LESSONS.push({
    id: L.id, oldId: null, source: 'new',
    title: L.t, sub: L.sub, mins: L.mins, goal: L.goal, body: L.body,
    task: L.task, checks: L.checks, interview: L.interview || null, mistakes: null,
    cards: L.cards, striver: L.striver || null, leetcode: L.leetcode || null
  });
}
/* batch D/E/F lessons (Nov 2026 round): Module P Bio-Rad + Module S6 pre-study */
if (!batchD.lessons || batchD.lessons.length !== 8) fail('expected 8 batch-D lessons, got ' + (batchD.lessons ? batchD.lessons.length : 0));
if (!batchE.lessons || batchE.lessons.length !== 10) fail('expected 10 batch-E lessons, got ' + (batchE.lessons ? batchE.lessons.length : 0));
if (!batchF.lessons || batchF.lessons.length !== 5) fail('expected 5 batch-F lessons, got ' + (batchF.lessons ? batchF.lessons.length : 0));
for (const L of batchD.lessons.concat(batchE.lessons, batchF.lessons)) {
  if (moduleKeyFor(L.id) !== L.module) fail('batch-D/E/F lesson ' + L.id + ' module field is ' + L.module);
  if (!L.cards || L.cards.length !== 6) fail('batch-D/E/F lesson ' + L.id + ' cards != 6');
  LESSONS.push({
    id: L.id, oldId: null, source: 'new',
    title: L.t, sub: L.sub, mins: L.mins, goal: L.goal, body: L.body,
    task: L.task, checks: L.checks, interview: L.interview || null, mistakes: null,
    cards: L.cards, striver: null, leetcode: null
  });
}
/* YouTube fixes (Nov 2026 round): researched replacements override weak/shared
   videos. Applied last, after every lesson's video is registered. Null entries
   keep the current video (and its Shared flag). */
let fixesApplied = 0;
for (const f of ytFixes) {
  if (!f.youtube_url) continue;
  if (!ytByNew[f.id]) fail('youtube fix for unknown lesson ' + f.id);
  ytByNew[f.id] = { url: f.youtube_url, title: f.video_title, channel: f.channel, sharedWith: null };
  fixesApplied++;
}
console.log('YouTube fixes applied: ' + fixesApplied + ' / ' + ytFixes.length);
/* order: B, D, M0..M9, numeric within module */
LESSONS.sort(function (a, b) {
  const ka = MODULE_ORDER.indexOf(moduleKeyFor(a.id));
  const kb = MODULE_ORDER.indexOf(moduleKeyFor(b.id));
  if (ka !== kb) return ka - kb;
  return parseInt(a.id.split('.')[1], 10) - parseInt(b.id.split('.')[1], 10);
});
if (LESSONS.length !== 150) fail('expected 150 lessons, got ' + LESSONS.length);
const seenIds = {};
for (const L of LESSONS) {
  if (seenIds[L.id]) fail('duplicate lesson id ' + L.id);
  seenIds[L.id] = true;
  const yt = ytByNew[L.id];
  if (!yt || !yt.url) fail('no YouTube URL resolved for ' + L.id);
  L.yt = yt;
  L.module = moduleKeyFor(L.id);
  L.moduleTitle = MODULE_BY_KEY[L.module].title;
  L.track = trackFor(L.id);
  L.url = 'lessons/' + fileFor(L.id);
  const split = splitBody(L.body);
  L.readHtml = readWithIdsAndRefs(split.readHtml, yt.url);
  L.pres = split.pres;
  L.subtopics = subtopicsFrom(L.body);
  if (L.subtopics.length < 3 || L.subtopics.length > 4) console.log('WARN subtopics ' + L.id + ': ' + L.subtopics.length);
  if (!L.checks || L.checks.length < 2 || L.checks.length > 5) fail('checks not in 2..5 for ' + L.id);
  if (!L.interview || L.interview.length !== 2) console.log('WARN interview missing/short for ' + L.id);
  if (L.goal.indexOf('<') !== -1 || L.task.indexOf('<') !== -1) console.log('WARN goal/task contains < for ' + L.id);
}
const perModule = {};
for (const L of LESSONS) perModule[L.module] = (perModule[L.module] || 0) + 1;
console.log('per-module counts:', JSON.stringify(perModule));
const EXPECTED_COUNTS = { B: 10, D: 17, M0: 11, M1: 10, M2: 11, M3: 10, M4: 9, M5: 11, M6: 9, M7: 10, M8: 9, M9: 10, S6: 15, P: 8 };
for (const k of MODULE_ORDER) {
  if (perModule[k] !== EXPECTED_COUNTS[k]) fail('module ' + k + ' count ' + perModule[k] + ', expected ' + EXPECTED_COUNTS[k]);
}

/* ---------------- data.js ---------------- */
const fsai = {
  total: LESSONS.length,
  modules: MODULES.map(function (m) {
    return { id: m.key, badge: m.badge, title: m.title, desc: m.desc, meta: m.meta, track: m.track, count: perModule[m.key] };
  }),
  lessons: LESSONS.map(function (L) {
    return {
      id: L.id, module: L.module, moduleTitle: L.moduleTitle, title: L.title, sub: L.sub,
      mins: L.mins, track: L.track, url: L.url,
      yt: { url: L.yt.url, title: L.yt.title, channel: L.yt.channel },
      subtopics: L.subtopics,
      checks: L.checks,
      cards: L.cards || null,
      striver: L.striver || null,
      leetcode: L.leetcode || null
    };
  })
};
let dataJs = 'window.FSAI = ' + JSON.stringify(fsai, null, 2) + ';\n';
dataJs = dataJs.replace(/<\/script/gi, '<\\/script');
fs.mkdirSync(path.join(ROOT, 'assets', 'js'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'assets', 'js', 'data.js'), dataJs);
console.log('wrote assets/js/data.js (' + fsai.lessons.length + ' lessons)');

/* ---------------- HTML generation ---------------- */
const PLAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
function head(title, cssPath) {
  return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8"/>\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>\n' +
    '<meta name="color-scheme" content="dark light"/>\n<link rel="icon" href="data:,"/>\n' +
    '<script>try{if(localStorage.getItem("fsai_theme")==="light")document.documentElement.setAttribute("data-theme","light");}catch(e){}</script>\n' +
    '<title>' + esc(title) + '</title>\n' +
    '<link rel="preconnect" href="https://fonts.googleapis.com">\n' +
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
    '<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet">\n' +
    '<link rel="stylesheet" href="' + cssPath + '?v=6"/>\n</head>\n';
}
function topbar(homePrefix) {
  const h = homePrefix;
  return '<header class="topbar"><div class="topbar-inner">\n' +
    '<a class="brand" href="' + h + 'index.html"><span class="brand-dot">&lt;/&gt;</span><span class="brand-text">Full Stack + AI — Study Lessons</span><span class="brand-text-short">Full Stack + AI</span></a>\n' +
    '<nav class="nav" id="siteNav" aria-label="Site sections">\n' +
    '<a href="' + h + 'index.html#dashboard">Dashboard</a><a href="' + h + 'index.html#lessons">Lessons</a><a href="' + h + 'practice.html">Practice</a>' +
    '<div class="nav-drop"><button class="nav-drop-btn" id="modDropBtn" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="modDropMenu">Modules ▾</button>' +
    '<div class="nav-drop-menu" id="modDropMenu" role="menu">' +
    '<a href="' + h + 'modules/b.html" role="menuitem">Basics — Start From Zero</a>' +
    '<a href="' + h + 'modules/d.html" role="menuitem">DSA — Data Structures &amp; Algorithms</a>' +
    '<a href="' + h + 'modules/m0.html" role="menuitem">M0 — Foundations</a>' +
    '<a href="' + h + 'modules/m1.html" role="menuitem">M1 — JavaScript Deep</a>' +
    '<a href="' + h + 'modules/m2.html" role="menuitem">M2 — Python Fluency</a>' +
    '<a href="' + h + 'modules/m3.html" role="menuitem">M3 — Node &amp; Express</a>' +
    '<a href="' + h + 'modules/m4.html" role="menuitem">M4 — Firebase + SQL</a>' +
    '<a href="' + h + 'modules/m5.html" role="menuitem">M5 — AI Engineering ★</a>' +
    '<a href="' + h + 'modules/m6.html" role="menuitem">M6 — Editor &amp; Runtime</a>' +
    '<a href="' + h + 'modules/m7.html" role="menuitem">M7 — Android</a>' +
    '<a href="' + h + 'modules/m8.html" role="menuitem">M8 — DevOps &amp; Shipping</a>' +
    '<a href="' + h + 'modules/m9.html" role="menuitem">M9 — Industry Add-Ons</a>' +
    '<a href="' + h + 'modules/s6.html" role="menuitem">Sem 6 — College Pre-Study</a>' +
    '<a href="' + h + 'modules/p.html" role="menuitem">Bio-Rad Project — Patent Landscape</a>' +
    '</div></div>\n' +
    '</nav><div class="topbar-right"><button class="theme-toggle" id="themeToggle" type="button" aria-label="Switch to light theme" aria-pressed="false" title="Toggle light / dark theme">☀️</button><button class="nav-toggle" id="navToggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="siteNav">☰</button><span class="xp-badge" data-xp-badge title="Total XP — +20 per completed lesson, +5 per self-check you mark “I knew it”">⚡ 0 XP</span></div></div></header>\n';
}
function footer() {
  return '<footer><div class="wrap">Study lessons for Vikas Patil • Skillzify v2 stack verified against the codebase (Nov 2026) • ' +
    '150 lessons • 14 modules • Starts Wed 9 Dec 2026 • 31-week plan to 8 Jul 2027 • ' +
    'Full-stack + DSA together — daily DSA block, Sunday LeetCode contest, mistake log with 3- and 7-day re-solves.</div></footer>\n';
}
function scripts(prefix) {
  return '<script src="' + prefix + 'assets/js/data.js?v=6"></script>\n<script src="' + prefix + 'assets/js/app.js?v=6"></script>\n</body>\n</html>\n';
}
function ytBtnSmall(yt) {
  return '<a class="yt-btn yt-btn-sm" href="' + esc(yt.url) + '" target="_blank" rel="noopener" title="' + esc(yt.title) + ' — ' + esc(yt.channel) + '">' + PLAY_SVG + 'Watch</a>';
}
function lessonRow(L, prefix, withStatus) {
  /* div row (not a nested-anchor): title links to the lesson, Watch is a real
     link opening YouTube in a new tab — no double navigation, works without JS. */
  let s = '<div class="lesson-row">\n' +
    '<span class="lnum">' + esc(L.id) + '</span>\n' +
    '<a class="ltitle" href="' + prefix + L.url + '">' + esc(L.title) + '<span class="lsub">' + esc(L.sub) + '</span></a>\n' +
    ytBtnSmall(L.yt) + '\n' +
    '<span class="lmins">' + L.mins + ' min</span>\n';
  if (withStatus) s += '<span class="lstatus" data-lesson-status="' + esc(L.id) + '">Not started</span>\n';
  s += '</div>\n';
  return s;
}
function moduleCard(m, prefix) {
  const lessons = LESSONS.filter(function (L) { return L.module === m.key; });
  let s = '<article class="module" data-cat="' + m.track + '" data-module-progress="' + m.key + '">\n' +
    '<div class="module-head"><span class="phase-badge">' + esc(m.badge) + '</span><div>\n' +
    '<h3><a href="' + prefix + 'modules/' + m.key.toLowerCase() + '.html">' + esc(m.title) + '</a></h3>\n' +
    '<p>' + esc(m.desc) + '</p>\n' +
    '<div class="meta"><span>' + esc(m.meta[0]) + '</span><span>' + esc(m.meta[1]) + '</span><span>' + lessons.length + ' lessons</span></div>\n' +
    '</div></div>\n' +
    '<div class="mod-progress"><div class="progress-bar"><div class="progress-fill"></div></div><span data-module-count>0 / ' + lessons.length + ' done</span></div>\n' +
    '<div class="mod-toggle-row"><button class="mod-toggle" type="button" aria-expanded="false">Show lessons ▸</button></div>\n' +
    '<div class="lesson-list">\n';
  for (const L of lessons) s += lessonRow(L, prefix, false);
  s += '</div></article>\n';
  return s;
}

/* ---------------- index.html (dashboard home) ---------------- */
const TIMELINE = [
  ['Wk 1', '9 – 15 Dec', 'Kickoff — Basics (B.1–B.3) + DSA Phase 1 (D.1)', 'Placement Readiness Training (2–8 Dec) is done — this is the first free week, but still deliberately light: CodeCrafters evenings run to 14 Dec, Codex Community Live on Sat 12 Dec, DevFest on Sun 13 Dec, and Skillzify social posting starts 9 Dec evenings. Just start: HTML base, Git and VS Code, plus the daily 45–60 min DSA block from 9 Dec (complexity). First LeetCode contest: Sun 20 Dec (13 Dec is DevFest).', '3 + 1 lessons'],
  ['Wk 2', '16 – 22 Dec', 'Basics finish (B.4–B.10) + Sem 6 pre-study starts (S6.1–S6.3)', 'First clear week — no training, no CodeCrafters. Finish the basics (CSS, JS, Python), then open Distributed Systems: basics, communication & coordination, consistency & replication. Pune Expo starts Tue 22 Dec (runs 22–24 Dec). DSA: arrays & two pointers (D.2). Sunday: first LeetCode contest.', '7 + 3 + 1 lessons'],
  ['Wk 3', '23 – 29 Dec', 'Sem 6 pre-study push — Distributed Systems finish + IoT (S6.4–S6.10)', 'The December study push — the freest week of the month. Fault tolerance & consensus, resource management & scheduling; then the full IoT block: architecture, sensors/embedded basics, protocols, data & cloud, security & applications. Pune Expo wraps Thu 24 Dec. DSA: strings & hashing, recursion (D.3–D.4).', '7 + 2 lessons'],
  ['Wk 4', '30 Dec – 5 Jan', 'Sem 6 pre-study finish — academic AI (S6.11–S6.15) + Bio-Rad kickoff (P.1–P.2)', 'Skillzify launches Fri 1 Jan — keep launch day light. Academic AI: foundations & agents, search algorithms, knowledge representation & logic, probabilistic reasoning, ML/NLP basics — pre-study done by Sun 3 Jan, before Sem 6 college starts Mon 4 Jan. Bio-Rad: patent basics + data sources — prep for the mentor/Bio-Rad discussion. DSA: linked lists (D.5).', '5 + 2 + 1 lessons'],
  ['Wk 5', '6 – 12 Jan', 'Bio-Rad data pipeline (P.3–P.4) + DSA (D.6)', 'First full college week — deliberately light, evenings only. Bio-Rad: collect patent data with Python, clean it with pandas. DSA: stacks & queues (D.6), daily block continues.', '2 + 1 lessons'],
  ['Wk 6–7', '13 – 26 Jan', 'Module 0 — Foundations (0.1–0.11) + Bio-Rad analysis (P.5–P.8)', 'College is on — the course load goes lighter, evenings only. QUASAR 5.0 finale 23–24 Jan — that weekend is off. Foundations: how pages load, HTTP & DNS, rendering, semantic HTML, CSS, forms, animation, accessibility, Grid & Flexbox deep. Bio-Rad: TF-IDF, clustering, white-space scoring, Streamlit dashboard — project MVP done. DSA: sorting & binary search, trees (D.7–D.8).', '11 + 4 + 2 lessons'],
  ['Wk 8–10', '27 Jan – 16 Feb', 'Module 1 — JS Deep (1.1–1.10) + DSA (D.9)', 'Closures, this & prototypes, async & fetch, the event loop, DOM events, state, DOM deep, then React. DSA: heaps (D.9), 2–3 LeetCode problems a day.', '10 + 1 lessons'],
  ['Wk 11–12', '17 Feb – 2 Mar', 'Module 2 — Python (2.1–2.11) + DSA (D.10)', 'Core Python, data structures, OOP and OOP deep, files & JSON pipelines, NumPy/Pandas, pytest. DSA: graphs BFS/DFS (D.10). Saturday: re-solve the week’s mistakes.', '11 + 1 lessons'],
  ['Wk 13–15', '3 – 23 Mar', 'Module 3 — Node & Express (3.1–3.10) + DSA Phase 3 (D.11)', 'Event loop, routing & middleware, REST design, auth & JWT, rate limits, testing deep, GraphQL. DSA: DP (D.11). Take the full 3 weeks.', '10 + 1 lessons'],
  ['Wk 16–17', '24 Mar – 6 Apr', 'Module 4 — Firebase + SQL (4.1–4.9) + DSA (D.12)', 'Auth, Firestore modelling & queries, merge rules, security rules, offline persistence, SQL contrast. DSA: interview simulation (D.12) — re-solve the whole mistake log from memory.', '9 + 1 lessons'],
  ['Wk 18–20', '7 – 27 Apr', 'Module 5 — AI Engineering ★ (5.1–5.11) + DSA patterns (D.13–D.17)', 'LLM concepts → Gemini API → prompt patterns → structured output → embeddings & RAG → failover, guardrails and AI agents. DSA patterns: sliding window, two pointers deep, greedy, bit manipulation, tries — plus timed sets (2 problems, 60 min, 3×/week) and Sunday contests. The core month.', '11 + 5 lessons'],
  ['Wk 21', '28 Apr – 4 May', 'Module 6 — Editor & Runtime (6.1–6.9) + mock interviews', 'WASM/Pyodide, CodeMirror, Monaco, Mermaid, DevTools debugging, performance profiling. DSA: mock interviews — explain your approach out loud, record yourself.', '9 lessons'],
  ['Wk 22–24', '5 – 25 May', 'Module 7 — Android (7.1–7.10) + company-tagged problems', 'Kotlin → Compose → coroutines → navigation → Room and Room deep → Firebase Android → Play Store. DSA: company-tagged LeetCode for wherever you’re applying.', '10 lessons'],
  ['Wk 25–27', '26 May – 15 Jun', 'Module 8 — DevOps & Shipping (8.1–8.9) + interview sprint', 'Git strategies, Actions CI/CD, Docker, Render, secrets & monitoring. DSA: mediums in ~25 minutes, explaining clearly. Timed for Summer 2027 internship applications.', '9 lessons'],
  ['Wk 28–30', '16 Jun – 6 Jul', 'Module 9 — Industry Add-Ons (9.1–9.10) + capstone', 'React hooks, TypeScript, SQL deep, Vitest/Jest testing, system design, AWS basics, Docker Compose, Next.js, WebSockets, web performance. Rebuild a Skillzify Mini end-to-end from a blank page and deploy it.', '10 lessons + capstone'],
  ['Wk 31', '7 – 8 Jul', 'Final pass — applications out', 'Final full re-solve of the mistake log, capstone polish, applications out before the summer window closes.', '2 days']
];
function buildHome() {
  let h = head('Full Stack Development with AI — Study Lessons', 'assets/css/style.css');
  h += '<body data-page="home">\n' + topbar('');
  h += '<main class="wrap">\n';
  /* hero */
  h += '<section class="hero"><div class="hero-grid"><div>\n' +
    '<div class="eyebrow">For Vikas • Starts Wed 9 Dec 2026 • Sem 6 from 4 Jan 2027</div>\n' +
    '<h1>Full study lessons for the whole Skillzify stack — with AI.</h1>\n' +
    '<p class="lead">This is no longer just a roadmap. Every module is now a set of <b>complete written lessons</b>: watch the video, read the concept explained in plain language, see the real code, how that exact idea works inside Skillzify v2, a hands-on practice task, and self-check questions with answers. Read a lesson, do the task, check yourself — then move on. December front-loads your Sem 6 pre-study and the Bio-Rad project track; the full-stack modules run through to June.</p>\n' +
    '<div class="chips"><span class="chip">14 modules • 150 lessons</span><span class="chip">31 weeks • 9 Dec 2026 – 8 Jul 2027</span><span class="chip">Video + reading + practice in every lesson</span><span class="chip">DSA daily, in the same plan</span></div>\n' +
    '<div class="ctas"><a class="btn btn-primary" href="lessons/b-1.html">Open Lesson B.1 — HTML Base</a><a class="btn btn-secondary" href="practice.html">🎯 Practice quizzes</a><a class="btn btn-secondary" href="#timeline">See the week-by-week schedule ↓</a></div>\n' +
    '<p style="font-size:13.5px;color:var(--faint);margin-top:14px;max-width:560px">The rule for every lesson: <b style="color:var(--text)">Watch → read it → say it back in your own words → do the practice task → answer the self-checks.</b> If you can’t explain it, you haven’t learned it yet.</p>\n' +
    '</div>\n' +
    '<aside class="stack-card" aria-label="Course overview">\n' +
    '<h3>What you’re studying</h3><p>150 lessons across the 7 layers of Skillzify, plus DSA as a full module of its own, the industry add-ons (React, TypeScript, SQL, AWS, Next.js, testing), Sem 6 pre-study (Distributed Systems, IoT, academic AI) and the Bio-Rad patent-landscape project track. Progress, XP, notes and quiz results save in this browser, on this device.</p>\n' +
    '<div class="layer"><b>DSA</b><span>Striver A2Z • LeetCode • Mistake log</span></div>\n' +
    '<div class="layer"><b>Browser</b><span>HTML • CSS • Vanilla JS</span></div>\n' +
    '<div class="layer"><b>In-browser Python</b><span>Pyodide • CodeMirror • Mermaid</span></div>\n' +
    '<div class="layer"><b>Backend</b><span>Node 20 • Express 4</span></div>\n' +
    '<div class="layer"><b>Data &amp; Auth</b><span>Firebase Auth • Firestore</span></div>\n' +
    '<div class="layer"><b>AI</b><span>Gemini API • RAG • Evals</span></div>\n' +
    '<div class="layer"><b>Mobile</b><span>Kotlin • Jetpack Compose</span></div>\n' +
    '<div class="layer"><b>Shipping</b><span>GitHub Actions • Render • GA4</span></div>\n' +
    '<div class="layer"><b>Sem 6</b><span>Distributed Systems • IoT • AI theory</span></div>\n' +
    '<div class="layer"><b>Bio-Rad</b><span>Patents • pandas • TF-IDF • Streamlit</span></div>\n' +
    '<div class="progress-box"><div style="display:flex;justify-content:space-between;font-size:13px;font-weight:800"><span>Lessons completed</span><span id="progText">0 / 150</span></div><div class="progress-bar"><div class="progress-fill" id="progFill"></div></div></div>\n' +
    '</aside></div></section>\n';
  /* dashboard */
  h += '<section class="section" id="dashboard">\n<h2>Your study dashboard</h2><p class="sub">Progress, XP and quiz results are saved in this browser on this device, so you can close the tab and pick up where you left off.</p>\n' +
    '<div class="dash">\n' +
    '<div class="ring-wrap" role="img" aria-label="Overall course progress ring">\n' +
    '<svg width="170" height="170" viewBox="0 0 170 170"><circle class="ring-bg" cx="85" cy="85" r="74"></circle><circle class="ring-fg" id="ringFg" cx="85" cy="85" r="74" stroke-dasharray="464.96" stroke-dashoffset="464.96"></circle></svg>\n' +
    '<div class="ring-center"><div><b id="ringPct">0%</b><span>Complete</span></div></div></div>\n' +
    '<div style="width:100%">\n<div class="dash-stats">\n' +
    '<div class="stat"><b id="statLessons">0 / 150</b><span>Lessons done</span></div>\n' +
    '<div class="stat stat-xp"><b id="statXp">0 XP</b><span>XP earned</span></div>\n' +
    '<div class="stat"><b id="statStreak">0 days</b><span>Study streak</span></div>\n' +
    '<div class="stat"><b id="statQuiz">0 passed</b><span>Self-checks passed</span></div>\n' +
    '</div>\n<div class="xp-level"><div class="xp-level-head"><span id="xpLevelName">Level 1 · Novice</span><span id="xpLevelText">0 / 100 XP to Explorer</span></div><div class="xp-level-bar"><div class="xp-level-fill" id="xpLevelFill"></div></div></div>\n' +
    '<div class="dsa-box"><div class="dsa-box-head"><span><b>DSA progress</b> — Striver A2Z + LeetCode</span><span id="dsaProgText">0 / 17 DSA lessons done</span></div><div class="progress-bar"><div class="progress-fill" id="dsaProgFill"></div></div><div class="dsa-today" id="dsaToday"></div></div>\n' +
    '<div class="daily-box" id="dailyChallenge"></div>\n' +
    '<div class="next-up" id="nextUp"></div>\n</div>\n' +
    '<p class="dash-note">How XP works: <b>+20 XP</b> per completed lesson, <b>+5 XP</b> per self-check you mark “I knew it”, <b>+5 XP</b> per passed coding challenge and daily challenge. Streak counts consecutive days with at least one completed lesson. Finishing all 14 module mastery checks is the real graduation — the XP is just the scoreboard. DSA lessons earn XP exactly like full-stack lessons.</p>\n' +
    '</div></section>\n';
  /* how to study (verbatim from original) */
  h += '<section class="section" id="how">\n<h2>How to study each lesson</h2><p class="sub">You already shipped this stack once — with help. These lessons exist so every file in Skillzify becomes a file you could write from a blank page.</p>\n' +
    '<div class="grid3">\n' +
    '<div class="card"><span class="num">01 — READ ACTIVELY</span><h3>Concept before syntax</h3><p>Each lesson opens with the problem the technology solves and what breaks without it. Don’t skip to the code — the explanation is the lesson; the code is the proof.</p></div>\n' +
    '<div class="card"><span class="num">02 — DO THE TASK</span><h3>Every lesson ends in a build</h3><p>Each lesson has a practice task that recreates a piece of Skillzify in miniature — a theme toggle, a capped API route, a two-user sync test. No task done, no next lesson.</p></div>\n' +
    '<div class="card"><span class="num">03 — CHECK YOURSELF</span><h3>Self-checks with answers</h3><p>Tap a self-check question to reveal the answer only after you’ve said yours out loud. Then keep your daily 30–45 min of Striver DSA running in parallel — it’s a separate track.</p></div>\n' +
    '</div></section>\n';
  /* lessons */
  h += '<section class="section" id="lessons">\n<h2>Lessons — 14 modules, 150 lessons</h2><p class="sub">Work through them in order; each module builds on the last. Tap any lesson to open its own page — video, explanation, code, Skillzify connection, practice task and self-checks. DSA sits right after Basics in the journey — one DSA lesson a week, daily LeetCode on top. Sem 6 pre-study and the Bio-Rad project track sit at the end of the journey but are studied first, in December — the schedule below shows the real order.</p>\n';
  h += '<div class="journey" aria-label="Module journey path">\n';
  const journeyLabels = { B: 'Basics', D: 'DSA', M0: 'Foundations', M1: 'JS Deep', M2: 'Python', M3: 'Node', M4: 'Firebase', M5: 'AI ★', M6: 'Tools', M7: 'Android', M8: 'DevOps', M9: 'Industry', S6: 'Sem 6', P: 'Bio-Rad' };
  for (const m of MODULES) {
    h += '<a class="jnode" href="modules/' + m.key.toLowerCase() + '.html"><span class="jdot">' + esc(m.badge) + '</span><small>' + esc(journeyLabels[m.key]) + '</small><span class="jbar"><i style="width:0%"></i></span></a>\n';
  }
  h += '</div>\n';
  h += '<div class="search-row">\n<input class="search-input" id="searchInput" type="search" placeholder="Search all 150 lessons — try “merge rules”, “RAG”, “TF-IDF”, “Lamport”, “MQTT”…" aria-label="Search lessons">\n<span class="search-count">Search covers titles and subtopics</span>\n</div>\n<div id="searchResults"></div>\n';
  h += '<div class="filters" role="group" aria-label="Filter modules">\n' +
    '<button class="filter-btn active" data-filter="all">All modules</button>\n' +
    '<button class="filter-btn" data-filter="basics">Basics</button>\n' +
    '<button class="filter-btn" data-filter="dsa">DSA</button>\n' +
    '<button class="filter-btn" data-filter="frontend">Frontend</button>\n' +
    '<button class="filter-btn" data-filter="backend">Backend</button>\n' +
    '<button class="filter-btn" data-filter="database">Database</button>\n' +
    '<button class="filter-btn" data-filter="ai">AI</button>\n' +
    '<button class="filter-btn" data-filter="android">Android</button>\n' +
    '<button class="filter-btn" data-filter="devops">DevOps &amp; Cloud</button>\n' +
    '<button class="filter-btn" data-filter="industry">Industry</button>\n' +
    '<button class="filter-btn" data-filter="sem6">Sem 6</button>\n' +
    '<button class="filter-btn" data-filter="project">Bio-Rad Project</button></div>\n' +
    '<label class="filter-select-wrap" for="filterSelect">Filter: <select id="filterSelect" aria-label="Filter modules">\n' +
    '<option value="all">All modules</option><option value="basics">Basics</option><option value="dsa">DSA</option><option value="frontend">Frontend</option><option value="backend">Backend</option><option value="database">Database</option><option value="ai">AI</option><option value="android">Android</option><option value="devops">DevOps &amp; Cloud</option><option value="industry">Industry</option><option value="sem6">Sem 6</option><option value="project">Bio-Rad Project</option>\n</select></label>\n';
  h += '<div id="moduleList">\n';
  for (const m of MODULES) h += moduleCard(m, '');
  h += '</div>\n<p id="noResults" class="hidden" style="color:var(--muted);font-size:14px">No modules in this filter.</p>\n</section>\n';
  h += '<section class="section" id="review">\n<h2>Marked for review</h2><p class="sub">Lessons you starred with ☆ — re-read them, re-solve their problems, then unstar. This list saves in this browser.</p>\n<div id="reviewList"></div>\n</section>\n';
  /* timeline */
  h += '<section class="section" id="timeline">\n<h2>Week-by-week study schedule — full-stack + DSA + Sem 6 + Bio-Rad together</h2><p class="sub">One combined plan from Wed 9 Dec 2026 (the first free day after placement training, 2–8 Dec): full-stack lessons in the morning, a 45–60 minute DSA block every day from 9 Dec, LeetCode Weekly Contest every Sunday, Saturday for re-solving the week’s mistakes. Week 1 stays light — CodeCrafters evenings (to 14 Dec), Codex Community Live (12 Dec), DevFest (13 Dec), Skillzify social posting from 9 Dec — then December front-loads the Sem 6 pre-study (done by Sun 3 Jan) and the Bio-Rad kickoff before college starts Mon 4 Jan 2027. Pune Expo runs 22–24 Dec, Skillzify launches Fri 1 Jan (kept light), and QUASAR 5.0 lands 23–24 Jan. After college starts, the course load lightens around it. One full rest day every week.</p>\n<div class="timeline">\n';
  for (const w of TIMELINE) {
    h += '<div class="week"><b>' + esc(w[0]) + '<br>' + esc(w[1]) + '</b><div><strong>' + esc(w[2]) + '</strong><p>' + esc(w[3]) + '</p></div><span>' + esc(w[4]) + '</span></div>\n';
  }
  h += '</div></section>\n';
  /* mastery: one item per module, first mastery point of each */
  h += '<section class="section" id="mastery">\n<h2>Mastery check — the finish line</h2><p class="sub">You’re done when you can honestly say all of these — out loud, without notes. One per module; the full 3-point check lives on each module page. This is a self-check list, not a form: nothing here is saved or submitted.</p>\n<ul class="checklist">\n';
  for (const m of MODULES) {
    h += '<li><span class="dot">✓</span><span><b>' + esc(m.badge) + ' — ' + esc(m.title) + ':</b> ' + esc(MASTERY[m.key][0]) + '</span></li>\n';
  }
  h += '</ul>\n<div class="note" style="margin-top:16px"><p><b style="color:var(--text)">A note on courses:</b> these lessons cover the same ground as an all-in-one course (DSA + MERN + AI) but sequenced around <i>your</i> codebase, with Striver (free) carrying the parallel DSA track. If you later add a paid course, slot it into the matching module instead of restarting from zero — Alpha-style DSA into the daily block, Delta-style MERN into Modules 1, 3 and 4, SigmaX-style AI into Module 5. The Sem 6 module is pre-study only (no exact syllabus yet) — when the real syllabus lands, map each unit to its lesson and fill the gaps; the Bio-Rad module is the learning track for the live project, so its practice tasks double as project milestones.</p></div>\n</section>\n';
  h += '</main>\n' + footer() + scripts('');
  return h;
}

/* ---------------- module pages ---------------- */
function buildModule(m) {
  const lessons = LESSONS.filter(function (L) { return L.module === m.key; });
  const first = lessons[0];
  let h = head(m.title + ' — Full Stack + AI Study Lessons', '../assets/css/style.css');
  h += '<body data-page="module" data-module="' + m.key + '">\n' + topbar('../');
  h += '<main class="wrap">\n';
  h += '<p class="crumb"><a href="../index.html">Home</a> &nbsp;›&nbsp; ' + esc(m.title) + '</p>\n';
  h += '<section class="section"><div class="module module-page">\n' +
    '<div class="module-head"><span class="phase-badge">' + esc(m.badge) + '</span><div>\n' +
    '<h1>' + esc(m.title) + '</h1>\n<p>' + esc(m.desc) + '</p>\n' +
    '<div class="meta"><span>' + esc(m.meta[0]) + '</span><span>' + esc(m.meta[1]) + '</span><span>' + lessons.length + ' lessons</span></div>\n' +
    '</div></div>\n' +
    '<div class="mod-progress"><div class="progress-bar"><div class="progress-fill" id="modProgFill"></div></div><span id="modProgText">0 / ' + lessons.length + ' lessons done</span></div>\n' +
    '<div style="padding:0 20px 18px"><a class="btn btn-primary" id="startNextBtn" href="../' + first.url + '">Start Lesson ' + esc(first.id) + ' →</a></div>\n' +
    '<div class="jump-row"><label for="jumpSelect">Jump to lesson:</label><select id="jumpSelect"><option value="">Choose a lesson…</option>' +
    lessons.map(function (L) { return '<option value="../' + L.url + '">Lesson ' + esc(L.id) + ' — ' + esc(L.title) + '</option>'; }).join('') + '</select></div>\n' +
    '<div class="lesson-list">\n';
  for (const L of lessons) h += lessonRow(L, '../', true);
  h += '</div>\n';
  h += '<div class="mastery-box"><h4>Mastery self-check — <span id="masteryCount">0 / 3 ticked</span></h4>\n' +
    '<p>Tick each one you can honestly do without notes. Ticks save in this browser.</p>\n';
  for (let i = 0; i < 3; i++) {
    h += '<label class="mitem"><input type="checkbox" class="mastery-check" data-idx="' + i + '"><span class="mtxt">' + esc(MASTERY[m.key][i]) + '</span></label>\n';
  }
  h += '</div></div>\n<p style="margin-top:16px"><a href="../index.html">← Back to dashboard</a></p>\n</section>\n</main>\n' + footer() + scripts('../');
  return h;
}

/* ---------------- coding challenges (DSA lessons, JS runner) ---------------- */
const CHALLENGES = {
  'D.1': { prompt: 'Write countOps(n) so it returns the number of operations a nested loop over n items performs (n × n).',
    starter: 'function countOps(n) {\n  // TODO: return n * n\n  return 0;\n}',
    test: 'console.log(countOps(5));\nconsole.log(countOps(10));',
    expected: '25\n100' },
  'D.2': { prompt: 'Write twoSum(nums, target) returning the two indices [i, j] whose values add up to target. Use a hash map for O(n).',
    starter: 'function twoSum(nums, target) {\n  // TODO: use a Map of value -> index\n  return [];\n}',
    test: 'console.log(twoSum([2, 7, 11, 15], 9).join(","));\nconsole.log(twoSum([3, 2, 4], 6).join(","));',
    expected: '0,1\n1,2' },
  'D.3': { prompt: 'Write isAnagram(a, b) returning true when the two strings are anagrams (same letters, any order).',
    starter: 'function isAnagram(a, b) {\n  // TODO: count letters with a Map or object\n  return false;\n}',
    test: 'console.log(isAnagram("listen", "silent"));\nconsole.log(isAnagram("rat", "car"));',
    expected: 'true\nfalse' },
  'D.4': { prompt: 'Write sumTo(n) recursively: return 1 + 2 + ... + n. Base case: n === 0 returns 0.',
    starter: 'function sumTo(n) {\n  // TODO: recursive case + base case\n  return 0;\n}',
    test: 'console.log(sumTo(5));\nconsole.log(sumTo(10));',
    expected: '15\n55' },
  'D.5': { prompt: 'Write sumList(head) that walks a linked list ({val, next}) and returns the sum of all values.',
    starter: 'function sumList(head) {\n  // TODO: walk node by node, adding val\n  return 0;\n}',
    test: 'const list = { val: 1, next: { val: 2, next: { val: 3, next: null } } };\nconsole.log(sumList(list));',
    expected: '6' },
  'D.6': { prompt: 'Write isValid(s) returning true when brackets (), [], {} are balanced and correctly nested. Use a stack.',
    starter: 'function isValid(s) {\n  // TODO: push openers, pop on matching closers\n  return false;\n}',
    test: 'console.log(isValid("()[]{}"));\nconsole.log(isValid("(]"));',
    expected: 'true\nfalse' },
  'D.7': { prompt: 'Write binarySearch(arr, target) returning the index of target in a sorted array, or -1. Halve the range each step.',
    starter: 'function binarySearch(arr, target) {\n  // TODO: lo/hi pointers, mid each step\n  return -1;\n}',
    test: 'console.log(binarySearch([1, 3, 5, 7, 9], 7));\nconsole.log(binarySearch([1, 3, 5, 7, 9], 4));',
    expected: '3\n-1' },
  'D.8': { prompt: 'Write inorder(root) returning an array of values from an in-order traversal of a binary tree ({val, left, right}).',
    starter: 'function inorder(root) {\n  // TODO: left subtree, then val, then right subtree\n  return [];\n}',
    test: 'const tree = { val: 2, left: { val: 1, left: null, right: null }, right: { val: 3, left: null, right: null } };\nconsole.log(inorder(tree).join(","));',
    expected: '1,2,3' },
  'D.9': { prompt: 'Write kthLargest(nums, k) returning the k-th largest value (k = 1 means the maximum).',
    starter: 'function kthLargest(nums, k) {\n  // TODO: sort descending (or use a heap) and pick index k - 1\n  return 0;\n}',
    test: 'console.log(kthLargest([3, 2, 1, 5, 6, 4], 2));\nconsole.log(kthLargest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4));',
    expected: '5\n4' },
  'D.10': { prompt: 'Write bfs(graph, start) returning nodes in breadth-first order. graph is an object of node -> neighbour array.',
    starter: 'function bfs(graph, start) {\n  // TODO: queue + visited set\n  return [];\n}',
    test: 'const g = { A: ["B", "C"], B: ["D"], C: ["D"], D: [] };\nconsole.log(bfs(g, "A").join(","));',
    expected: 'A,B,C,D' },
  'D.11': { prompt: 'Write climbStairs(n): the number of ways to climb n stairs taking 1 or 2 steps at a time. Use DP (it is Fibonacci in disguise).',
    starter: 'function climbStairs(n) {\n  // TODO: ways[i] = ways[i-1] + ways[i-2]\n  return 0;\n}',
    test: 'console.log(climbStairs(3));\nconsole.log(climbStairs(5));',
    expected: '3\n8' },
  'D.12': { prompt: 'Interview drill: write maxSubarray(nums) returning the largest sum of any contiguous subarray (Kadane’s algorithm).',
    starter: 'function maxSubarray(nums) {\n  // TODO: track best-ending-here and best-so-far\n  return 0;\n}',
    test: 'console.log(maxSubarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]));\nconsole.log(maxSubarray([5, 4, -1, 7, 8]));',
    expected: '6\n23' },
  'D.13': { prompt: 'Write maxWindowSum(nums, k): the maximum sum of any k consecutive elements, using a sliding window.',
    starter: 'function maxWindowSum(nums, k) {\n  // TODO: first window sum, then slide: add entering, subtract leaving\n  return 0;\n}',
    test: 'console.log(maxWindowSum([2, 1, 5, 1, 3, 2], 3));\nconsole.log(maxWindowSum([2, 3, 4, 1, 5], 2));',
    expected: '9\n7' },
  'D.14': { prompt: 'Write isPalindrome(s) ignoring case and non-alphanumeric characters, using two pointers moving inward.',
    starter: 'function isPalindrome(s) {\n  // TODO: clean the string, then compare from both ends\n  return false;\n}',
    test: 'console.log(isPalindrome("A man, a plan, a canal: Panama"));\nconsole.log(isPalindrome("race a car"));',
    expected: 'true\nfalse' },
  'D.15': { prompt: 'Write minCoins(amount, coins): fewest coins for amount using the greedy choice (largest coin first). Coins are canonical, e.g. [1, 5, 10, 25].',
    starter: 'function minCoins(amount, coins) {\n  // TODO: sort descending, take as many of each coin as fit\n  return 0;\n}',
    test: 'console.log(minCoins(41, [1, 5, 10, 25]));\nconsole.log(minCoins(63, [1, 5, 10, 25]));',
    expected: '4\n6' },
  'D.16': { prompt: 'Write singleNumber(nums): every value appears twice except one. Find it with XOR (x ^ x = 0, x ^ 0 = x).',
    starter: 'function singleNumber(nums) {\n  // TODO: XOR everything together\n  return 0;\n}',
    test: 'console.log(singleNumber([4, 1, 2, 1, 2]));\nconsole.log(singleNumber([2, 2, 1]));',
    expected: '4\n1' },
  'D.17': { prompt: 'Build a tiny Trie: insert(word) and startsWith(prefix) returning true when any inserted word starts with prefix.',
    starter: 'class Trie {\n  constructor() { this.root = {}; }\n  insert(word) {\n    // TODO: walk/create a node per character, mark end with "$"\n  }\n  startsWith(prefix) {\n    // TODO: walk the prefix; true if the whole path exists\n    return false;\n  }\n}',
    test: 'const t = new Trie();\nt.insert("apple");\nconsole.log(t.startsWith("app"));\nconsole.log(t.startsWith("apx"));',
    expected: 'true\nfalse' }
};

/* ---------------- lesson pages ---------------- */
function buildLesson(L, idx) {
  const prev = idx > 0 ? LESSONS[idx - 1] : null;
  const next = idx < LESSONS.length - 1 ? LESSONS[idx + 1] : null;
  const mod = MODULE_BY_KEY[L.module];
  let h = head('Lesson ' + L.id + ' — ' + L.title + ' — Full Stack + AI', '../assets/css/style.css');
  h += '<body data-page="lesson" data-lesson="' + esc(L.id) + '">\n' + topbar('../');
  h += '<main class="wrap">\n';
  h += '<p class="crumb"><a href="../index.html">Home</a> &nbsp;›&nbsp; <a href="../modules/' + mod.key.toLowerCase() + '.html">' + esc(mod.title) + '</a> &nbsp;›&nbsp; Lesson ' + esc(L.id) + '</p>\n';
  h += '<article class="reader lesson-page">\n';
  h += '<div class="reader-top"><span class="reader-crumb">Lesson ' + esc(L.id) + ' • ' + esc(mod.title) + ' • ' + L.mins + ' min</span><button class="review-star" id="reviewStar" type="button" aria-pressed="false">☆ Mark for review</button></div>\n';
  h += '<div class="reader-body">\n<h2>' + esc(L.title) + '</h2>\n<p class="goal">' + esc(L.sub) + '</p>\n';
  /* 1. Watch */
  h += '<h3 class="lesson-sec" id="watch" data-acc="watch">1 · Watch <span class="acc-chev">▾</span></h3>\n<div class="acc-body"><div class="watch-box">\n' +
    '<a class="yt-btn" href="' + esc(L.yt.url) + '" target="_blank" rel="noopener">' + PLAY_SVG + 'Watch on YouTube</a>\n' +
    '<p class="watch-meta"><b>' + esc(L.yt.title) + '</b><span>' + esc(L.yt.channel) + '</span></p>\n';
  if (L.yt.sharedWith) {
    h += '<p class="shared-note">Shared with Lesson ' + esc(L.yt.sharedWith) + ' — no dedicated video exists for this exact subtopic, so this is the closest video for this lesson.</p>\n';
  }
  h += '</div></div>\n';
  /* 2. Read */
  h += '<h3 class="lesson-sec" id="read" data-acc="read">2 · Read <span class="acc-chev">▾</span></h3>\n<div class="acc-body">\n';
  h += '<ol class="sub-index">\n';
  for (let i = 0; i < L.subtopics.length; i++) {
    h += '<li><a href="#sub-' + (i + 1) + '">' + esc(L.subtopics[i]) + '</a></li>\n';
  }
  h += '</ol>\n';
  h += '<div class="callout why"><b>Goal — by the end of this lesson</b>' + esc(L.goal) + '</div>\n';
  h += L.readHtml + '\n';
  /* common mistakes (original M0–M2 lessons only, from EXTRA) */
  if (L.mistakes) {
    h += '<div class="callout build"><b>Watch out — common mistakes</b><ul>\n';
    for (const mst of L.mistakes) h += '<li>' + esc(mst) + '</li>\n';
    h += '</ul></div>\n';
  }
  /* 3. Flashcards */
  h += '</div>\n<h3 class="lesson-sec" id="flashcards-sec" data-acc="flashcards">3 · Flashcards <span class="acc-chev">▾</span></h3>\n<div class="acc-body"><p class="muted-note">Tap a card to flip it. Shuffle when you want a fresh order — say the answer before you flip.</p><div id="flashcards"></div></div>\n';
  /* 4. Code */
  h += '<h3 class="lesson-sec" id="code" data-acc="code">4 · Code <span class="acc-chev">▾</span></h3>\n<div class="acc-body">\n<p class="muted-note">▶ Run works for JavaScript snippets below — it runs in a sandboxed worker with a 2-second timeout. Python, HTML and CSS snippets are read-only here.</p>\n';
  if (L.pres.length) {
    for (const pre of L.pres) {
      h += '<div class="code-block"><button class="copy-btn" data-copy>Copy</button><pre>' + pre + '</pre></div>\n';
    }
  } else {
    h += '<p class="muted-note">Concepts only — no code snippet in this lesson.</p>\n';
  }
  h += '</div>\n';
  /* 5. Practice */
  h += '<h3 class="lesson-sec" id="practice" data-acc="practice">5 · Practice <span class="acc-chev">▾</span></h3>\n<div class="acc-body"><div class="callout build"><b>Your task</b>' + esc(L.task) + '</div>\n';
  if (CHALLENGES[L.id]) {
    const ch = CHALLENGES[L.id];
    const chJson = JSON.stringify({ starter: ch.starter, test: ch.test, expected: ch.expected }).replace(/<\//g, '<\\/');
    h += '<div class="challenge"><h4>💻 Coding challenge — solve it here (+5 XP)</h4>\n' +
      '<p>' + esc(ch.prompt) + '</p>\n' +
      '<p class="muted-note">Complete the TODO in the editor below, then press Run &amp; check — your output is compared with the expected answer.</p>\n' +
      '<textarea class="challenge-editor" rows="7" spellcheck="false" aria-label="Your solution code">' + esc(ch.starter) + '</textarea>\n' +
      '<button class="run-btn challenge-run" type="button">▶ Run &amp; check</button>\n' +
      '<p class="challenge-status"></p>\n' +
      '<div class="run-output challenge-output" aria-live="polite"></div>\n' +
      '<script type="application/json" class="challenge-data">' + chJson + '</script>\n</div>\n';
  }
  if (L.striver) {
    h += '<div class="dsa-practice"><h4>DSA practice — Striver + LeetCode</h4>\n' +
      '<p>Spine: <a href="' + esc(L.striver.url) + '" target="_blank" rel="noopener">Striver A2Z — ' + esc(L.striver.section) + '</a></p>\n' +
      '<p>Solve these on LeetCode, then log every miss in your mistake log (pattern, what went wrong, re-solve date — redo after 3 days and again after 7):</p>\n<ul>\n';
    for (const p of L.leetcode) h += '<li><a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(p.title) + '</a></li>\n';
    h += '</ul></div>\n';
  }
  h += '</div>\n';
  /* 6. Check */
  h += '<h3 class="lesson-sec" id="check" data-acc="check">6 · Check <span class="acc-chev">▾</span></h3>\n<div class="acc-body"><p class="muted-note">Say your answer out loud first, then reveal. Mark “I knew it” for +5 XP each — or “Didn’t know it” to count it as a miss. Your score shows below.</p>\n';
  for (let i = 0; i < L.checks.length; i++) {
    /* buttons + answer must share a parent: app.js finds .quiz-answer via b.parentElement */
    h += '<div class="quiz-q"><p class="qq">' + esc(L.checks[i][0]) + '</p>\n' +
      '<button class="quiz-reveal qbtn">Reveal answer</button>' +
      '<button class="quiz-knew qbtn" data-qi="' + i + '">I knew it (+5 XP)</button>' +
      '<button class="quiz-missed qbtn" data-qi="' + i + '">Didn\'t know it</button>\n' +
      '<p class="quiz-answer">' + esc(L.checks[i][1]) + '</p></div>\n';
  }
  if (L.cards && L.cards.length) {
    h += '<h4 class="bonus-head">Bonus round — flashcards (+5 XP each)</h4>\n<p class="muted-note">Define each term out loud before revealing. These count toward your score below.</p>\n';
    for (let i = 0; i < L.cards.length; i++) {
      h += '<div class="quiz-q"><p class="qq">What is “' + esc(L.cards[i][0]) + '”?</p>\n' +
        '<button class="quiz-reveal qbtn">Reveal answer</button>' +
        '<button class="quiz-knew qbtn" data-qi="f' + i + '">I knew it (+5 XP)</button>' +
        '<button class="quiz-missed qbtn" data-qi="f' + i + '">Didn\'t know it</button>\n' +
        '<p class="quiz-answer">' + esc(L.cards[i][1]) + '</p></div>\n';
    }
  }
  h += '<p class="quiz-score" id="quizScore"></p>\n<button class="qbtn quiz-retry" id="quizRetry" type="button" style="display:none">↻ Retry quiz</button></div>\n';
  /* 7. Interview */
  h += '<h3 class="lesson-sec" id="interview" data-acc="interview">7 · Interview <span class="acc-chev">▾</span></h3>\n<div class="acc-body">\n';
  if (L.interview) {
    for (const pair of L.interview) {
      /* buttons + answer must share a parent: app.js finds .interview-answer via b.parentElement */
      h += '<div class="interview-q"><p class="iq">' + esc(pair[0]) + '</p>\n' +
        '<button class="interview-reveal qbtn">Reveal model answer</button>\n' +
        '<p class="interview-answer">' + esc(pair[1]) + '</p></div>\n';
    }
  } else {
    h += '<p class="muted-note">No interview questions were written for this lesson.</p>\n';
  }
  h += '</div>\n';
  /* 8. Notes */
  h += '<h3 class="lesson-sec" id="notes" data-acc="notes">8 · Notes <span class="acc-chev">▾</span></h3>\n<div class="acc-body">\n' +
    '<textarea class="notes-area" id="lessonNotes" placeholder="Your own words: what did this lesson teach you? What will you try next?"></textarea>\n' +
    '<p><span class="saved-note" id="notesSaved"></span></p></div>\n';
  h += '</div>\n'; /* reader-body */
  /* footer: complete + prev/next */
  h += '<div class="reader-foot">\n<button class="mark-btn" id="completeBtn">Mark lesson complete (+20 XP)</button>\n';
  if (prev) h += '<a class="nav-btn prev" href="' + fileFor(prev.id) + '">← Lesson ' + esc(prev.id) + '</a>\n';
  else h += '<button class="nav-btn prev" disabled>← Start</button>\n';
  if (next) h += '<a class="nav-btn next" href="' + fileFor(next.id) + '">Lesson ' + esc(next.id) + ' →</a>\n';
  else h += '<button class="nav-btn next" disabled>Course complete 🎉</button>\n';
  h += '</div>\n</article>\n</main>\n' + footer() + scripts('../');
  return h;
}

/* ---------------- practice page ---------------- */
function buildPractice() {
  let h = head('Practice Quizzes — Full Stack + AI Study Lessons', 'assets/css/style.css');
  h += '<body data-page="practice">\n' + topbar('');
  h += '<main class="wrap">\n';
  h += '<p class="crumb"><a href="index.html">Home</a> &nbsp;›&nbsp; Practice</p>\n';
  h += '<section class="section"><h1 class="practice-title">🎯 Practice quizzes</h1>\n' +
    '<p class="sub">Mixed self-checks from every lesson — say your answer out loud, reveal, then grade yourself honestly. “I knew it” earns +5 XP and syncs with the lesson pages, so your dashboard score stays true.</p>\n' +
    '<div id="practiceRoot"></div>\n' +
    '<p style="margin-top:16px"><a href="index.html">← Back to dashboard</a></p>\n</section>\n</main>\n' + footer() + scripts('');
  return h;
}

/* ---------------- CSS: original <style> + additions ---------------- */
const origHtml = fs.readFileSync(path.join(ROOT, 'original-index-backup.html'), 'utf8');
const styleMatch = origHtml.match(/<style>([\s\S]*?)<\/style>/);
if (!styleMatch) fail('no <style> block in original');
let css = styleMatch[1];
css = css.replace(/^\s*\n/, '');
const CSS_ADD = [
'',
'/* ---- Multi-page additions (93-lesson build, Nov 2026) ---- */',
'.brand{color:var(--text)}',
'.xp-badge{display:inline-flex;align-items:center;gap:7px;font-size:13px;font-weight:800;padding:8px 14px;border:1px solid rgba(255,255,255,.45);border-radius:999px;background:linear-gradient(135deg,#fcd34d,#f59e0b 55%,#f97316);color:#1c1005;white-space:nowrap;flex:0 0 auto;box-shadow:0 4px 16px rgba(245,158,11,.35),inset 0 1px 0 rgba(255,255,255,.5);letter-spacing:.01em}',
'.xp-badge .xp-ico{font-size:14px;line-height:1}',
'.xp-badge .xp-lvl{font-weight:700;opacity:.75}',
'.topbar-right{display:flex;align-items:center;flex:0 0 auto;margin-left:8px}',
'.topbar-inner{padding-right:24px}',
'.nav{flex:1 1 auto;min-width:0}',
'.stat-xp{background:linear-gradient(160deg,#2a2110,#171208);border-color:#3d2f10}',
'.stat-xp b{color:#fbbf24}',
'.xp-level{margin-top:12px;background:var(--bg2);border:1px solid var(--line);border-radius:14px;padding:12px 14px}',
'.xp-level-head{display:flex;justify-content:space-between;gap:12px;font-size:13px;font-weight:800}',
'.xp-level-head span:last-child{color:var(--faint)}',
'.xp-level-bar{height:8px;background:rgba(255,255,255,.12);border-radius:999px;overflow:hidden;margin-top:8px}',
'.xp-level-fill{height:100%;background:linear-gradient(90deg,#fcd34d,#f59e0b);width:0%;transition:width .3s;border-radius:999px}',
'@media(max-width:700px){.topbar-right{margin-left:auto}}',
'/* ---- Responsive navbar + mobile polish (Nov 2026) ---- */',
'.nav-toggle{display:none;align-items:center;justify-content:center;width:44px;height:44px;border-radius:12px;border:1px solid var(--line);background:var(--bg2);color:var(--text);font-size:20px;line-height:1;flex:0 0 auto}',
'.brand-text-short{display:none}',
'html,body{overflow-x:clip}',
'input,select,textarea{font-size:16px}',
'/* ---- Navbar: never wrap, never spill (Nov 2026 fix) ---- */',
'.topbar-inner{flex-wrap:nowrap}',
'.brand{white-space:nowrap;flex-shrink:0}',
'.brand-text{white-space:nowrap}',
'.nav{flex-wrap:nowrap}',
'.nav a{white-space:nowrap}',
'.nav-drop-btn{white-space:nowrap}',
'.nav-drop-menu a{white-space:nowrap}',
'@media(max-width:1100px){',
'  .topbar{position:sticky}',
'  .topbar-inner{flex-wrap:nowrap;height:58px;padding-top:0;padding-bottom:0}',
'  .nav-toggle{display:inline-flex}',
'  .nav{display:none;position:absolute;top:58px;left:0;right:0;flex-direction:column;align-items:stretch;gap:2px;width:100%;padding:10px 16px 14px;background:#0d1730;border-bottom:1px solid var(--line);box-shadow:0 18px 30px rgba(0,0,0,.45);z-index:40}',
'  .topbar.nav-open .nav{display:flex}',
'  .nav a{width:100%;padding:13px 14px;font-size:15px;min-height:48px}',
'  .brand{font-size:14px;min-width:0}',
'  .brand-text{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
'}',
'@media(max-width:560px){',
'  .brand-text{display:none}',
'  .brand-text-short{display:inline}',
'  .xp-badge .xp-lvl{display:none}',
'  .xp-badge{padding:8px 11px;font-size:12.5px}',
'  h1{font-size:32px}',
'  .wrap{padding:0 16px}',
'  .topbar-inner{padding:0 16px}',
'  .search-input{font-size:16px}',
'}',
'.crumb{font-size:13.5px;font-weight:700;color:var(--faint);margin:22px 0 0}',
'.crumb a{color:var(--teal)}',
'.module-page{margin-top:14px}',
'.module-page h2{font-size:26px;letter-spacing:-.03em;margin:0;line-height:1.15}',
'.module-page .module-head p{color:var(--muted)}',
'',
'/* YouTube buttons — YouTube red, white text, play icon */',
'.yt-btn{display:inline-flex;align-items:center;gap:9px;background:#FF0000;color:#fff!important;font-weight:800;font-size:15px;padding:12px 18px;border-radius:12px;border:none;min-height:46px;text-decoration:none}',
'.yt-btn:hover{background:#cc0000}',
'.yt-btn svg{width:20px;height:20px;fill:#fff;flex:0 0 auto}',
'.yt-btn-sm{font-size:12px;padding:7px 11px;min-height:34px;border-radius:9px;gap:6px}',
'.yt-btn-sm svg{width:14px;height:14px}',
'.watch-box{background:var(--bg2);border:1px solid var(--line);border-radius:16px;padding:18px;margin:10px 0 4px}',
'.watch-meta{margin:12px 0 0;font-size:14px;color:var(--muted)}',
'.watch-meta b{display:block;color:var(--text);font-size:15px}',
'.watch-meta span{font-size:13px;color:var(--faint)}',
'.shared-note{margin:10px 0 0;font-size:13px;color:var(--amber)}',
'.sub-yt{margin:-2px 0 4px!important;font-size:13px}',
'.sub-yt a{color:var(--faint);font-weight:700}',
'.sub-yt a:hover{color:var(--teal)}',
'',
'/* Lesson page sections */',
'.lesson-page{margin-top:14px}',
'.lesson-sec{font-size:19px;margin:30px 0 8px!important;letter-spacing:-.01em;color:var(--text)}',
'.sub-index{margin:8px 0 4px;padding-left:22px;color:var(--muted);font-size:15px}',
'.sub-index li{margin:5px 0}',
'.code-ref{font-size:13.5px;color:var(--faint);font-style:italic}',
'.muted-note{color:var(--faint);font-size:14px}',
'.code-block{position:relative;margin:12px 0}',
'.code-block pre{margin:0}',
'.lesson-page .reader-body h4{scroll-margin-top:80px}',
'.sub-index a{scroll-margin-top:80px}',
'/* Anchor targets must land below the sticky 58px topbar, not under it */',
'html{scroll-padding-top:78px}',
'#dashboard,#lessons,#how,#mastery,#review,#timeline{scroll-margin-top:78px}',
'',
'/* Quiz + interview (wired to assets/js/app.js: .quiz-answer/.interview-answer + .open) */',
'.quiz-answer,.interview-answer{display:none;font-size:14.5px;color:var(--muted);margin:10px 0 2px}',
'.quiz-answer.open,.interview-answer.open{display:block}',
'.quiz-q>.qbtn,.interview-q>.qbtn{display:inline-block;margin:8px 8px 0 0}',
'.interview-q{border:1px solid var(--line);border-radius:14px;padding:16px 18px;margin:12px 0;background:var(--bg2)}',
'.interview-q .iq{font-weight:800;font-size:15px;margin:0 0 6px;color:var(--text)}',
'.qbtn:disabled{opacity:.65;cursor:default}',
'.qbtn.earned{background:var(--teal);border-color:var(--teal);color:#fff}',
'',
'/* Notes */',
'.notes{margin-top:8px}',
'',
'/* Mastery checkboxes on module pages */',
'.mastery-check{flex:0 0 auto;width:22px;height:22px;accent-color:#2dd4bf;margin-top:1px;cursor:pointer}',
'.mitem{cursor:pointer}',
'',
'/* Search hits (dashboard, rendered by app.js) */',
'#searchResults{display:grid;gap:8px;margin:10px 0 4px}',
'#searchResults:empty{display:none}',
'.search-hit{display:flex;align-items:center;gap:14px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 16px;color:var(--text)}',
'.search-hit:hover{background:var(--bg2)}',
'.search-hit .hit-main{display:flex;flex-direction:column;gap:1px;flex:1;min-width:0}',
'.search-hit .hit-main b{font-size:14.5px}',
'.search-hit .hit-main span{font-size:12.5px;color:var(--faint);font-weight:700}',
'.search-empty{color:var(--muted);font-size:14px}',
'',
'/* Toast (created by app.js) */',
'#toast{position:fixed;left:50%;bottom:26px;transform:translate(-50%,20px);background:#14b8a6;color:#04211d;font-weight:800;font-size:14px;padding:12px 18px;border-radius:12px;box-shadow:var(--shadow);opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;z-index:99;max-width:90vw;text-align:center}',
'#toast.show{opacity:1;transform:translate(-50%,0)}',
'',
'/* Lesson rows: div row, title links to lesson, Watch is a real link */',
'a.lesson-row{text-decoration:none}',
'.lesson-row .ltitle{flex:1;min-width:0;color:var(--text)}',
'.lesson-row a.ltitle:hover{color:var(--teal)}',
'.lesson-row .lstatus{flex:0 0 auto;font-size:12px;font-weight:800;color:var(--faint);min-width:86px;text-align:right}',
'.lesson-row .lstatus.done{color:var(--teal)}',
'.lesson-row .yt-btn{flex:0 0 auto}',
'.module-head h3 a{color:var(--text)}',
'.module-head h3 a:hover{color:var(--teal)}',
'.reader-foot .nav-btn.prev{margin-left:0}',
'.reader-foot .mark-btn{margin-right:4px}',
'',
'/* ---- Compact layout (Nov 2026): denser, still readable ---- */',
'.hero{padding:26px 0 16px}',
'.hero-grid{gap:20px}',
'h1{font-size:38px}',
'.section{padding:18px 0}',
'.section h2{font-size:23px}',
'.section p.sub{margin:0 0 12px}',
'.module{margin-bottom:10px}',
'.module-head{padding:14px 18px 10px;gap:12px}',
'.module-head h1{font-size:24px;margin:0 0 8px}',
'.lesson-row{padding:10px 18px;min-height:48px;gap:12px}',
'.reader-body{padding:20px 24px}',
'.reader-body h2{font-size:26px}',
'.lesson-sec{margin:22px 0 6px!important}',
'.stack-card{padding:16px}',
'.layer{padding:8px 12px;margin-bottom:5px}',
'.card{padding:14px}',
'.week{padding:11px 14px;gap:10px}',
'.timeline{gap:8px}',
'.grid3{gap:10px}',
'.dash-stats{gap:10px}',
'@media(max-width:640px){.hero{padding:20px 0 12px}.reader-body{padding:16px}.module-head{padding:12px 14px 8px}.lesson-row{padding:9px 14px}}',
'',
'/* ---- Nav Modules dropdown ---- */',
'.nav-drop{position:relative;display:inline-flex}',
'.nav-drop-btn{color:var(--muted);font-size:13.5px;font-weight:700;padding:9px 10px;border-radius:999px;min-height:36px;display:inline-flex;align-items:center;background:none;border:none;cursor:pointer;font-family:inherit}',
'.nav-drop-btn:hover{background:var(--bg2);color:var(--text)}',
'.nav-drop-menu{display:none;position:absolute;top:calc(100% + 6px);left:0;min-width:280px;background:#0d1730;border:1px solid var(--line);border-radius:14px;padding:6px;box-shadow:0 18px 30px rgba(0,0,0,.45);z-index:50}',
'.nav-drop.open .nav-drop-menu{display:block}',
'.nav-drop-menu a{display:block;padding:10px 12px;border-radius:9px;font-size:13.5px;color:var(--muted);font-weight:700}',
'.nav-drop-menu a:hover{background:var(--bg2);color:var(--text)}',
'@media(max-width:1100px){.nav-drop{display:block;width:100%}.nav-drop-btn{width:100%;justify-content:space-between;padding:13px 14px;font-size:15px;min-height:48px}.nav-drop-menu{position:static;min-width:0;box-shadow:none;border:none;background:transparent;padding:0 0 0 12px}.nav-drop-menu a{padding:11px 12px;font-size:14px}}',
'',
'/* ---- Module collapse toggle + filter select (mobile) ---- */',
'.mod-toggle-row{padding:0 18px 10px}',
'.mod-toggle{background:var(--bg2);border:1px solid var(--line);color:var(--text);font-weight:800;font-size:12.5px;padding:7px 12px;border-radius:999px;cursor:pointer}',
'.mod-toggle:hover{border-color:var(--teal);color:var(--teal)}',
'.filter-select-wrap{display:none;margin:10px 0;font-size:13.5px;font-weight:800;color:var(--muted)}',
'.filter-select-wrap select{margin-left:6px;background:var(--bg2);color:var(--text);border:1px solid var(--line);border-radius:10px;padding:9px 10px;font-size:14px;font-weight:700}',
'@media(max-width:1100px){.filters{display:none}.filter-select-wrap{display:block}}',
'',
'/* ---- DSA dashboard box + Jump-to dropdown ---- */',
'.dsa-box{margin-top:12px;background:linear-gradient(160deg,#1a1030,#120a24);border:1px solid #3b2a6b;border-radius:14px;padding:12px 14px}',
'.dsa-box-head{display:flex;justify-content:space-between;gap:12px;font-size:13px;font-weight:800}',
'.dsa-box-head span:last-child{color:var(--faint)}',
'.dsa-today{margin-top:10px;font-size:13.5px;color:var(--muted)}',
'.dsa-today b{display:block;color:var(--text);font-size:13.5px}',
'.jump-row{display:flex;align-items:center;gap:10px;padding:0 20px 14px;font-size:13.5px;font-weight:800;color:var(--muted);flex-wrap:wrap}',
'.jump-row select{flex:1;min-width:220px;background:var(--bg2);color:var(--text);border:1px solid var(--line);border-radius:10px;padding:10px;font-size:14px;font-weight:700}',
'',
'/* ---- Lesson accordions ---- */',
'.lesson-sec{cursor:pointer;display:flex;align-items:center;gap:8px;user-select:none}',
'.lesson-sec:focus-visible{outline:2px solid var(--teal);outline-offset:4px;border-radius:6px}',
'.acc-chev{margin-left:auto;font-size:15px;color:var(--faint);transition:transform .2s;flex:0 0 auto}',
'.lesson-sec.closed .acc-chev{transform:rotate(-90deg)}',
'.acc-body{overflow:hidden}',
'',
'/* ---- Flashcards ---- */',
'.fc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;margin:10px 0}',
'.flashcard{perspective:800px;min-height:132px;cursor:pointer}',
'.fc-inner{position:relative;width:100%;height:100%;min-height:132px;transition:transform .45s;transform-style:preserve-3d}',
'.flashcard.flipped .fc-inner{transform:rotateY(180deg)}',
'.fc-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border:1px solid var(--line);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:6px;background:var(--bg2)}',
'.fc-face b{font-size:15px;color:var(--text)}',
'.fc-face span{font-size:13.5px;color:var(--muted)}',
'.fc-back{transform:rotateY(180deg);background:#0f2a2a;border-color:#1e4d4a}',
'.fc-back span{color:#d7f5ef}',
'.fc-tag{font-size:10.5px;font-weight:800;letter-spacing:.12em;color:var(--teal)}',
'.fc-hint{font-size:11.5px;color:var(--faint);margin-top:auto}',
'.fc-shuffle{margin-top:4px}',
'',
'/* ---- Quiz scoring + runner + review star ---- */',
'.quiz-score{display:none;font-weight:800;font-size:14.5px;margin:12px 0 0;padding:10px 14px;border-radius:12px;background:var(--bg2);border:1px solid var(--line)}',
'.quiz-score.show{display:block}',
'.qbtn.missed{background:#7f1d1d;border-color:#7f1d1d;color:#fff}',
'.quiz-retry{margin-top:10px}',
'.run-btn{display:inline-flex;align-items:center;gap:6px;margin:8px 0 0;background:#14b8a6;color:#04211d;border:none;border-radius:10px;padding:9px 14px;font-weight:800;font-size:13px;cursor:pointer}',
'.run-btn:hover{background:#2dd4bf}',
'.run-output{display:none;margin-top:8px;background:#060d1d;border:1px solid var(--line);border-radius:10px;padding:12px 14px;font-family:"JetBrains Mono",monospace;font-size:13px;color:#bfdbfe;white-space:pre-wrap;word-break:break-word}',
'.run-output.show{display:block}',
'.review-star{margin-left:auto;background:var(--bg2);border:1px solid var(--line);color:var(--text);font-weight:800;font-size:12.5px;padding:8px 12px;border-radius:999px;cursor:pointer;white-space:nowrap}',
'.review-star.on{background:#2a2110;border-color:#fbbf24;color:#fbbf24}',
'.dsa-practice{background:var(--bg2);border:1px solid #3b2a6b;border-radius:14px;padding:14px 16px;margin-top:12px}',
'.dsa-practice h4{margin:0 0 6px;font-size:15px}',
'.dsa-practice ul{margin:6px 0 0}',
'',
'/* ---- Design refresh + light theme + practice (Nov 2026 round) ---- */',
'.reader-body p{line-height:1.75;font-size:16px}',
'.reader-body h4{margin:26px 0 8px;font-size:17px;letter-spacing:-.01em}',
'.card,.module,.stat,.search-hit,.practice-mod{transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease}',
'.card:hover,.search-hit:hover,.practice-mod:hover{transform:translateY(-2px);box-shadow:var(--shadow);border-color:var(--teal)}',
'.module:hover{border-color:var(--teal);box-shadow:var(--shadow)}',
'.btn,.qbtn,.filter-btn,.mod-toggle,.review-star,.yt-btn{transition:background .15s ease,border-color .15s ease,transform .15s ease}',
'.btn:active,.qbtn:active,.filter-btn:active{transform:scale(.98)}',
':focus-visible{outline:2px solid var(--teal);outline-offset:2px;border-radius:6px}',
'.code-block pre{border-radius:12px;padding:16px;font-size:13.5px;line-height:1.65;overflow-x:auto}',
'.tok-kw{color:#c792ea;font-weight:600}',
'.tok-str{color:#c3e88d}',
'.tok-num{color:#f78c6c}',
'.tok-com{color:#637777;font-style:italic}',
'.tok-fn{color:#82aaff}',
'.tok-tag{color:#f07178;font-weight:600}',
'.tok-attr{color:#ffcb6b}',
'.tok-prop{color:#89ddff}',
'.theme-toggle{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:12px;border:1px solid var(--line);background:var(--bg2);font-size:17px;line-height:1;flex:0 0 auto;cursor:pointer;margin-right:8px}',
'.theme-toggle:hover{border-color:var(--teal)}',
'.daily-box{margin-top:12px;background:linear-gradient(160deg,#10231f,#0a1a17);border:1px solid #1e4d4a;border-radius:14px;padding:12px 14px}',
'.daily-head{display:flex;justify-content:space-between;gap:12px;font-size:13px;font-weight:800}',
'.daily-head span:last-child{color:var(--faint)}',
'.daily-q{font-size:15px;font-weight:700;margin:8px 0 2px;color:var(--text)}',
'.daily-from{font-size:13px;color:var(--faint);margin:0 0 8px}',
'.daily-actions{display:flex;gap:8px;flex-wrap:wrap}',
'.daily-actions .qbtn{margin:0}',
'.daily-answer{margin-top:10px}',
'.bonus-head{margin:22px 0 4px;font-size:15px;color:var(--teal)}',
'.challenge{margin-top:14px;background:var(--bg2);border:1px solid #3b2a6b;border-radius:14px;padding:14px 16px}',
'.challenge h4{margin:0 0 6px;font-size:15px}',
'.challenge-editor{width:100%;box-sizing:border-box;background:#060d1d;color:#bfdbfe;border:1px solid var(--line);border-radius:10px;padding:12px 14px;font-family:"JetBrains Mono",monospace;font-size:13.5px;line-height:1.6;margin:8px 0}',
'.challenge-status{font-size:13px;font-weight:800;color:var(--faint);margin:8px 0 0}',
'.practice-title{font-size:30px;letter-spacing:-.03em;margin:0 0 8px}',
'.practice-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin-top:14px}',
'.practice-mod{display:flex;flex-direction:column;gap:3px;align-items:flex-start;text-align:left;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px;cursor:pointer;color:var(--text);font-family:inherit}',
'.practice-mod b{font-size:15px}',
'.practice-mod span{font-size:12.5px;color:var(--faint);font-weight:700}',
'.practice-head{display:flex;justify-content:space-between;gap:12px;font-size:14px;font-weight:800;margin:14px 0 8px}',
'.practice-head span{color:var(--faint)}',
'.practice-from{font-size:13px;color:var(--faint);margin:2px 0 6px}',
'.practice-q{margin-top:14px}',
'.practice-results h3{font-size:22px;margin:16px 0 10px}',
'.practice-perfect{font-weight:800;color:var(--teal)}',
'.practice-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}',
'',
'/* Light theme: same brand, bright surfaces (dark stays the default) */',
'[data-theme="light"]{--bg:#f4f6fb;--bg2:#ffffff;--card:#ffffff;--line:#d8e0ee;--text:#0f172a;--muted:#334155;--faint:#64748b;--teal:#0d9488;--teal-bg:#ccfbf1;--teal-dark:#0f766e;--amber:#d97706;--amber-bg:#fef3c7;--navy:#e0e7ff;--code-bg:#0f172a;--code-text:#bfdbfe;--shadow:0 10px 30px rgba(15,23,42,.12)}',
'[data-theme="light"] .nav-drop-menu{background:#ffffff;box-shadow:0 18px 30px rgba(15,23,42,.18)}',
'[data-theme="light"] .nav{background:#ffffff}',
'[data-theme="light"] .fc-back{background:#ccfbf1;border-color:#5eead4}',
'[data-theme="light"] .fc-back span{color:#134e4a}',
'[data-theme="light"] .dsa-box{background:linear-gradient(160deg,#ede9fe,#f5f3ff);border-color:#c4b5fd}',
'[data-theme="light"] .daily-box{background:linear-gradient(160deg,#ccfbf1,#f0fdfa);border-color:#5eead4}',
'[data-theme="light"] .stat-xp{background:linear-gradient(160deg,#fef3c7,#fffbeb);border-color:#fcd34d}',
'[data-theme="light"] .stat-xp b{color:#b45309}',
'[data-theme="light"] .challenge{background:#f5f3ff;border-color:#c4b5fd}',
'[data-theme="light"] .challenge-editor{background:#0f172a;color:#bfdbfe}',
'[data-theme="light"] .run-output{background:#0f172a;color:#bfdbfe}',
'[data-theme="light"] .xp-level-bar{background:rgba(15,23,42,.12)}',
'[data-theme="light"] .tok-kw{color:#c792ea}',
'',
''
].join('\n');
css = css.replace(/\s+$/, '') + '\n' + CSS_ADD;

/* ---------------- write everything ---------------- */
fs.mkdirSync(path.join(ROOT, 'modules'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'lessons'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'assets', 'css'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'assets', 'css', 'style.css'), css);
console.log('wrote assets/css/style.css (' + css.length + ' chars)');
fs.writeFileSync(path.join(ROOT, 'index.html'), buildHome());
console.log('wrote index.html');
fs.writeFileSync(path.join(ROOT, 'practice.html'), buildPractice());
console.log('wrote practice.html');
for (const m of MODULES) {
  fs.writeFileSync(path.join(ROOT, 'modules', m.key.toLowerCase() + '.html'), buildModule(m));
}
console.log('wrote ' + MODULES.length + ' module pages');
for (let i = 0; i < LESSONS.length; i++) {
  const L = LESSONS[i];
  fs.writeFileSync(path.join(ROOT, 'lessons', fileFor(L.id)), buildLesson(L, i));
}
console.log('wrote ' + LESSONS.length + ' lesson pages');

/* ---------------- summary ---------------- */
const shared = LESSONS.filter(function (L) { return L.yt.sharedWith; });
console.log('\nSHARED videos (' + shared.length + '):');
for (const L of shared) console.log('  ' + L.id + ' ' + L.title + '  -> shares ' + L.yt.sharedWith + ' (' + L.yt.url + ')');
const WEAK = [
  ['4.4', 'still the Apple-platforms Firestore video — no dedicated sync/merge video found (fix null)'],
  ['7.8', 'still the odd-title video — Chaquopy tutorials exist but channels unverifiable (fix null)'],
  ['8.6', 'still Django+React on Render — best-fit hosting-models video channel unverifiable (fix null)'],
  ['5.9', 'still the rate-limiting video — failover/key-rotation video channel unverifiable (fix null)'],
  ['1.5', 'still shares 3.1 — deep event-loop video exists but channel unverifiable (fix null)'],
  ['3.3', 'still shares 3.2 — middleware video full title never surfaced (fix null)'],
  ['3.7', 'still shares 3.4 — error-handling video channel unverifiable (fix null)'],
  ['4.3', 'still shares 4.2 — Firestore series episode has no individual watch URL (fix null)'],
  ['4.5', 'still shares 4.2 — no dedicated offline-persistence video (fix null)'],
  ['6.4', 'still shares 6.3 — no dedicated CodeMirror 6 extensions tutorial (fix null)'],
  ['8.7', 'still shares 8.6 — Render deploy videos channels unverifiable (fix null)'],
  ['9.6', 'channel name brand-derived from description, not verbatim-verified'],
  ['6.9', 'Monaco is 1 of 3 editors covered — weakest batch-C match, kept (it does teach Monaco)'],
  ['9.3', 'covers window functions only, not indexes/transactions'],
  ['D.14', 'covers 3Sum/two-pointers, fast & slow not explicit'],
  ['3.10', 'uses Vitest + Supertest rather than node:test'],
  ['5.8', 'covers vector DBs/embeddings; prompt caching not covered'],
  ['D.3', 'replacement is hashing-focused; strings aspect thin'],
  ['6.3', 'replacement is a ~12-hour full build (CodeMirror 6 central but long)'],
  ['6.2', 'replacement is a PyScript first-look (PyScript runs on Pyodide)'],
  ['0.7', 'replacement is a small channel (~277 views), only dedicated verifiable tutorial found'],
  ['8.2', 'replacement covers branching/PR workflows, not Git Flow vs trunk-based comparison'],
  ['D.12', 'replacement channel shown as handle @sans_aura'],
  ['5.8', 'replacement channel shown as handle @are_agi'],
  ['7.4', 'replacement channel shown as handle @siddhubhaiya2881'],
  ['P.1', 'patent-attorney explainer (claims/prior art/term) — no dedicated CPC/IPC or patent-family tutorial could be verified on YouTube'],
  ['P.2', 'patent-search strategy video (Google Patents + USPTO) — no verified single video tours Lens.org, EPO OPS and WIPO Patentscope APIs'],
  ['P.7', 'patent-landscape methodology webinar demonstrated in Orbit Intelligence (commercial tool), not Python — method transfers, tool differs'],
  ['S6.1', 'CAP-theorem deep-dive; transparency and scalability only lightly touched'],
  ['S6.2', 'Lamport/vector clocks covered well; RPC and message queues not covered'],
  ['S6.4', 'Raft-focused; Paxos and Byzantine faults not covered'],
  ['S6.5', 'MapReduce-only (framed as advanced); load balancing, virtualization and cloud allocation not covered — weakest DS match'],
  ['S6.7', 'full beginner Arduino course (~10.5 hrs); Raspberry Pi/GPIO terminology limited'],
  ['S6.8', 'MQTT and CoAP in depth; LoRaWAN, Zigbee and BLE not among its 8 protocols'],
  ['S6.9', 'edge-vs-cloud comparison; AWS IoT and ThingSpeak platforms not covered'],
  ['S6.10', 'general IoT introduction; security coverage thin (snippet-claimed, not page-verified)'],
  ['S6.11', 'agent types and environments; PEAS and Turing test not explicit'],
  ['S6.12', 'BFS/DFS, heuristics and A* comparison; UCS worked detail and minimax not covered'],
  ['S6.14', 'Bayesian networks and inference; Bayes theorem basics largely assumed'],
  ['S6.15', 'ML algorithms overview; NLP pipeline only signposted, not taught in-video']
];
console.log('\nWEAK / off-topic links (kept as-is, flagged only):');
for (const w of WEAK) console.log('  ' + w[0] + ': ' + w[1]);
console.log('\nBUILD DONE: 150 lessons, 14 modules.');
