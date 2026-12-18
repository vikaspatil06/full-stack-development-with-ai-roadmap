/* Verify the built site. Run: node verify.js [port]
   Checks: all pages exist + HTTP 200, every lesson page's red Watch button
   carries exactly its resolved YouTube URL, prev/next chain covers all 142
   in order with no dead links/dups, data.js has 142 lessons with
   titles/subtopics, no stale counts, required element IDs present. */
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const vm = require('vm');
const ROOT = __dirname;
const PORT = parseInt(process.argv[2] || '8123', 10);

let failures = 0;
function check(ok, msg) {
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + msg);
  if (!ok) failures++;
}

const orig = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'original-modules.json'), 'utf8'));
const batchA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'new-lessons-batch-a.json'), 'utf8'));
const batchB = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'new-lessons-batch-b.json'), 'utf8'));
const batchC = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'new-lessons-batch-c.json'), 'utf8'));
const ytBatchC = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'youtube-links-batch-c.json'), 'utf8'));
const ytBatchE = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'youtube-links-batch-e.json'), 'utf8'));
const ytFixes = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'youtube-links-fixes.json'), 'utf8'));

/* expected resolved URLs: re-derive from build inputs independently */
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
const ytByNew = {};
function addYt(map) { for (const v of map) ytByNew[v.id] = v.youtube_url; }
addYt(JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'youtube-links-part1-0-2.json'), 'utf8')));
addYt(JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'youtube-links-part2-3-5.json'), 'utf8')));
addYt(JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'youtube-links-part3-6-8.json'), 'utf8')));
const ytOrigNew = {};
for (const oldId of Object.keys(RENUMBER)) ytOrigNew[RENUMBER[oldId]] = ytByNew[oldId];
const expected = Object.assign({}, ytOrigNew);
const ytDsa = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'youtube-links-dsa.json'), 'utf8'));
for (const v of ytDsa) expected[v.id] = v.youtube_url;
for (const L of batchA.lessons.concat(batchB.lessons)) {
  if (['4.9', '5.10', '8.8'].indexOf(L.id) !== -1) continue;
  if (L.youtube_url) expected[L.id] = L.youtube_url;
}
function resolveShared(id, target) {
  let cur = target, guard = 0;
  while (expected[cur] === undefined || (cur !== target && false)) { if (++guard > 10) throw new Error('cycle'); break; }
  /* shared targets point at lessons whose URL is already in expected (originals/directs) */
  return expected[cur];
}
for (const L of batchA.lessons.concat(batchB.lessons)) {
  if (['4.9', '5.10', '8.8'].indexOf(L.id) !== -1) continue;
  if (!L.youtube_url) {
    const target = L.id === '4.6' ? '4.9' : L.yt_shared_with;
    expected[L.id] = resolveShared(L.id, target);
  }
}
/* batch C/E videos + fixes overrides (applied last, mirroring build.js) */
for (const v of ytBatchC) expected[v.id] = v.youtube_url;
for (const v of ytBatchE) expected[v.id] = v.youtube_url;
for (const f of ytFixes) { if (f.youtube_url) expected[f.id] = f.youtube_url; }

const ORDER = ['B', 'D', 'M0', 'M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'S6'];
function keyOf(id) {
  if (id.indexOf('B.') === 0) return 'B';
  if (id.indexOf('D.') === 0) return 'D';
  if (id.indexOf('S6.') === 0) return 'S6';
  return 'M' + id.split('.')[0];
}
const lessonIds = Object.keys(expected).sort(function (a, b) {
  const ka = ORDER.indexOf(keyOf(a));
  const kb = ORDER.indexOf(keyOf(b));
  if (ka !== kb) return ka - kb;
  return parseInt(a.split('.')[1], 10) - parseInt(b.split('.')[1], 10);
});
check(lessonIds.length === 142, 'expected URL map has 142 lessons (got ' + lessonIds.length + ')');
function fileFor(id) { return id.replace('.', '-').toLowerCase() + '.html'; }

/* ---- file-level checks (no server needed) ---- */
const files = ['index.html', 'practice.html'].concat(
  ORDER.map(function (k) { return 'modules/' + k.toLowerCase() + '.html'; }),
  lessonIds.map(function (id) { return 'lessons/' + fileFor(id); }),
  ['assets/css/style.css', 'assets/js/data.js', 'assets/js/app.js', 'README.md']
);
let missing = [];
for (const f of files) if (!fs.existsSync(path.join(ROOT, f))) missing.push(f);
check(missing.length === 0, 'all ' + files.length + ' expected files exist' + (missing.length ? ' (missing: ' + missing.join(', ') + ')' : ''));

/* YouTube button check on all 93 lesson pages */
let ytOk = 0, ytBad = [];
for (const id of lessonIds) {
  const html = fs.readFileSync(path.join(ROOT, 'lessons', fileFor(id)), 'utf8');
  const m = html.match(/<a class="yt-btn" href="([^"]+)"/);
  if (!m) { ytBad.push(id + ': no yt-btn found'); continue; }
  if (m[1] === expected[id]) ytOk++;
  else ytBad.push(id + ': button=' + m[1] + ' expected=' + expected[id]);
}
check(ytOk === 142, 'red Watch button URL matches resolved URL for ' + ytOk + '/142' + (ytBad.length ? ' — ' + ytBad.slice(0, 5).join(' | ') : ''));

/* prev/next chain */
let chainOk = true, chainIssues = [];
const chainFiles = [];
for (let i = 0; i < lessonIds.length; i++) {
  const id = lessonIds[i];
  const html = fs.readFileSync(path.join(ROOT, 'lessons', fileFor(id)), 'utf8');
  const prevM = html.match(/<a class="nav-btn prev" href="([^"]+)"/);
  const nextM = html.match(/<a class="nav-btn next" href="([^"]+)"/);
  const prevId = i > 0 ? lessonIds[i - 1] : null;
  const nextId = i < lessonIds.length - 1 ? lessonIds[i + 1] : null;
  if (prevId && (!prevM || prevM[1] !== fileFor(prevId))) { chainOk = false; chainIssues.push(id + ' prev should be ' + prevId); }
  if (!prevId && prevM) { chainOk = false; chainIssues.push(id + ' should have no prev link'); }
  if (nextId && (!nextM || nextM[1] !== fileFor(nextId))) { chainOk = false; chainIssues.push(id + ' next should be ' + nextId); }
  if (!nextId && nextM) { chainOk = false; chainIssues.push(id + ' should have no next link'); }
  chainFiles.push(fileFor(id));
}
check(chainOk, 'prev/next chain covers all 142 in order, no dead links, no duplicates' + (chainIssues.length ? ' — ' + chainIssues.slice(0, 5).join(' | ') : ''));
check(new Set(chainFiles).size === 142, '142 unique lesson files in chain');

/* data.js validation */
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets', 'js', 'data.js'), 'utf8'), sandbox);
const FSAI = sandbox.window.FSAI;
check(FSAI && FSAI.total === 142, 'data.js total is 142');
check(FSAI.lessons.length === 142, 'data.js has 142 lessons');
check(FSAI.modules.length === 13, 'data.js has 13 modules');
let dataBad = [];
for (const L of FSAI.lessons) {
  if (!L.title || !L.sub || !L.url || !L.yt || !L.yt.url) dataBad.push(L.id + ': missing fields');
  if (!L.subtopics || L.subtopics.length < 3) dataBad.push(L.id + ': subtopics < 3');
  if (expected[L.id] && L.yt.url !== expected[L.id]) dataBad.push(L.id + ': data.js yt mismatch');
  if (L.module === 'D' && (!L.cards || L.cards.length < 4 || !L.striver || !L.leetcode || L.leetcode.length < 3)) dataBad.push(L.id + ': DSA cards/striver/leetcode missing');
  if (!L.checks || L.checks.length < 2) dataBad.push(L.id + ': checks missing in data.js (practice page needs them)');
}
check(dataBad.length === 0, 'data.js lessons all have title/sub/url/yt/subtopics(>=3)' + (dataBad.length ? ' — ' + dataBad.slice(0, 5).join(' | ') : ''));
const dataOrder = FSAI.lessons.map(function (l) { return l.id; });
check(JSON.stringify(dataOrder) === JSON.stringify(lessonIds), 'data.js lesson order matches B -> D -> M9 -> S6 chain');

/* stale counts */
const stalePats = ['37 lessons', '47 lessons', '93 lessons', '105 lessons', '127 lessons', '9 modules', '10 modules', '11 modules', '12 modules', '~20 weeks', '20 weeks', '25 weeks', '28 weeks', 'mid-Apr 2027', '20 May 2027', '9 Jun 2027', '27 Nov 2026', 'Hacktopia', '1 Dec 2026', '30 Jun 2027', 'Tue 1 Dec', '1 – 14 Dec', '1 Dec – 19 Apr', 'Weeks 2–5', '8 Dec – 4 Jan', '22 Dec – 18 Jan', '5 – 18 Jan', '19 Jan – 8 Feb', '9 – 22 Feb', '23 Feb – 15 Mar', '16 – 29 Mar', '30 Mar – 19 Apr', '20 – 26 Apr', '27 Apr – 17 May', '18 May – 7 Jun', '8 – 28 Jun', '29 – 30 Jun', '1 – 7 Dec', '8 – 14 Dec', '15 – 21 Dec', '22 – 28 Dec', '29 Dec – 4 Jan', '150 lessons', '14 modules', '8 Jul 2027', '31 weeks', '31-week plan', 'Bio-Rad', 'Patent Landscape', 'modules/p.html', '13 – 26 Jan', '27 Jan – 16 Feb', '17 Feb – 2 Mar', '3 – 23 Mar', '24 Mar – 6 Apr', '7 – 27 Apr', '28 Apr – 4 May', '5 – 25 May', '26 May – 15 Jun', '16 Jun – 6 Jul', '7 – 8 Jul', 'Weeks 6–7', 'Weeks 8–10', 'Weeks 28–30', 'Wk 31', '9 Dec 2026', 'Wed 9 Dec', '9 – 15 Dec', '16 – 22 Dec', '23 – 29 Dec', '30 Dec – 5 Jan', '6 – 12 Jan', '13 – 19 Jan', '20 Jan – 9 Feb', '10 – 23 Feb', '24 Feb – 16 Mar', '17 – 30 Mar', '31 Mar – 20 Apr', '21 – 27 Apr', '28 Apr – 18 May', '19 May – 8 Jun', '9 – 29 Jun', '30 Jun – 1 Jul', '1 Jul 2027', '9 Dec – 20 Apr', '16 Dec – 3 Jan', '30 Dec – 19 Jan', 'Weeks 2–4 • 16 Dec', 'CodeCrafters', 'DevFest', 'placement training', 'first free day'];
let staleHits = [];
for (const f of files) {
  if (f === 'README.md') continue;
  const txt = fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const p of stalePats) if (txt.indexOf(p) !== -1) staleHits.push(f + ': "' + p + '"');
}
check(staleHits.length === 0, 'no stale counts/dates (37/47/93/105/127 lessons, 9/10/11/12 modules, 20/25/28 weeks, 27 Nov / 1 Dec 2026 starts, 30 Jun 2027 end, old week ranges, Hacktopia) in built pages' + (staleHits.length ? ' — ' + staleHits.join(' | ') : ''));

/* required IDs per app.js */
const home = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
for (const id of ['ringFg', 'ringPct', 'statLessons', 'statXp', 'statStreak', 'statQuiz', 'progText', 'progFill', 'nextUp', 'searchInput', 'searchResults', 'noResults', 'dsaProgFill', 'dsaProgText', 'dsaToday', 'reviewList', 'filterSelect', 'xpLevelName', 'xpLevelText', 'xpLevelFill', 'dailyChallenge', 'themeToggle']) {
  check(home.indexOf('id="' + id + '"') !== -1, 'home has #' + id);
}
check(home.indexOf('data-page="home"') !== -1, 'home body[data-page=home]');
check((home.match(/data-module-progress/g) || []).length === 13, 'home has 13 module progress blocks');
check(home.indexOf('data-filter="dsa"') !== -1, 'home has DSA filter');
check(home.indexOf('data-filter="project"') === -1 && home.indexOf('data-filter="sem6"') !== -1, 'home has Sem 6 filter and no Bio-Rad filter');
check(home.indexOf('142 lessons') !== -1 && home.indexOf('13 modules') !== -1, 'home shows 142 lessons / 13 modules');
check(home.indexOf('18 Dec 2026') !== -1 && home.indexOf('4 Jan 2027') !== -1 && home.indexOf('10 Jul 2027') !== -1, 'home shows new plan dates (18 Dec 2026 start, Sem 6 4 Jan 2027, ends 10 Jul 2027)');
check(home.indexOf('Fri 18 Dec 2026') !== -1 && home.indexOf('30 weeks') !== -1 && home.indexOf('30-week plan to 10 Jul 2027') !== -1, 'home shows Fri 18 Dec 2026 start + 30-week plan to 10 Jul 2027');
check(home.indexOf('18 – 24 Dec') !== -1 && home.indexOf('25 – 31 Dec') !== -1 && home.indexOf('1 – 7 Jan') !== -1 && home.indexOf('8 – 14 Jan') !== -1 && home.indexOf('9 – 10 Jul') !== -1, 'timeline week ranges realigned (Wk1 18–24 Dec, Wk2 25–31 Dec, Wk3 1–7 Jan, Wk4 8–14 Jan, Wk30 9–10 Jul)');
check(home.indexOf('S6.1–S6.3') !== -1 && home.indexOf('S6.4–S6.10') !== -1 && home.indexOf('S6.11–S6.15') !== -1, 'Sem 6 pre-study re-paced (Wk1 S6.1–3, Wk2 S6.4–10, Wk3 S6.11–15 — done by 3 Jan)');
check(home.indexOf('18 Dec – 3 Jan') !== -1 && home.indexOf('18 Dec – 29 Apr') !== -1 && home.indexOf('18 Jun – 8 Jul') !== -1 && home.indexOf('8 – 28 Jan') !== -1, 'module chips realigned (S6 18 Dec–3 Jan, D 18 Dec–29 Apr, M0 8–28 Jan, M9 18 Jun–8 Jul)');
check(home.indexOf('modules/p.html') === -1 && home.indexOf('modules/s6.html') !== -1, 'home links to Sem 6 module page and not to Bio-Rad');
check(!fs.existsSync(path.join(ROOT, 'modules', 'p.html')), 'Bio-Rad module page modules/p.html is gone');
check(!fs.existsSync(path.join(ROOT, 'lessons', 'p-1.html')) && !fs.existsSync(path.join(ROOT, 'lessons', 'p-8.html')), 'Bio-Rad lesson pages lessons/p-*.html are gone');
check(FSAI.lessons.every(function (l) { return l.id.indexOf('P.') !== 0 && l.module !== 'P'; }), 'data.js has no P lessons or P module');
check(home.indexOf('id="modDropBtn"') !== -1, 'home has Modules dropdown button');
let modOk = true;
for (const k of ORDER) {
  const t = fs.readFileSync(path.join(ROOT, 'modules', k.toLowerCase() + '.html'), 'utf8');
  for (const id of ['modProgFill', 'modProgText', 'startNextBtn', 'masteryCount', 'jumpSelect']) {
    if (t.indexOf('id="' + id + '"') === -1) { modOk = false; console.log('FAIL module ' + k + ' missing #' + id); }
  }
  if (t.indexOf('data-module="' + k + '"') === -1) { modOk = false; console.log('FAIL module ' + k + ' missing data-module'); }
  if ((t.match(/class="mastery-check"/g) || []).length !== 3) { modOk = false; console.log('FAIL module ' + k + ' mastery-check count != 3'); }
}
check(modOk, 'all 13 module pages have modProgFill/modProgText/startNextBtn/masteryCount/jumpSelect + 3 mastery checks');
let lesOk = true, lesIssues = [];
for (const id of lessonIds) {
  const t = fs.readFileSync(path.join(ROOT, 'lessons', fileFor(id)), 'utf8');
  for (const need of ['id="completeBtn"', 'id="lessonNotes"', 'id="notesSaved"', 'data-page="lesson"', 'id="watch"', 'id="read"', 'id="code"', 'id="practice"', 'id="check"', 'id="interview"', 'id="notes"', 'id="flashcards"', 'id="quizScore"', 'id="quizRetry"', 'id="reviewStar"', 'id="flashcards-sec"']) {
    if (t.indexOf(need) === -1) { lesOk = false; lesIssues.push(id + ' missing ' + need); }
  }
  const quiz = (t.match(/class="quiz-reveal qbtn"/g) || []).length;
  const knew = (t.match(/class="quiz-knew qbtn"/g) || []).length;
  const missed = (t.match(/class="quiz-missed qbtn"/g) || []).length;
  const ans = (t.match(/class="quiz-answer"/g) || []).length;
  const iv = (t.match(/class="interview-reveal qbtn"/g) || []).length;
  if (quiz < 2 || knew !== quiz || missed !== quiz || ans !== quiz || iv !== 2) { lesOk = false; lesIssues.push(id + ' quiz/interview counts: reveal=' + quiz + ' knew=' + knew + ' missed=' + missed + ' ans=' + ans + ' iv=' + iv); }
  if ((t.match(/class="sub-yt"/g) || []).length < 3) { lesOk = false; lesIssues.push(id + ' subtopic yt-ref links < 3'); }
  if ((t.match(/data-acc="/g) || []).length !== 8) { lesOk = false; lesIssues.push(id + ' accordion sections != 8'); }
  if (id.indexOf('D.') === 0 && t.indexOf('dsa-practice') === -1) { lesOk = false; lesIssues.push(id + ' missing DSA practice box'); }
  if (id.indexOf('D.') === 0 && t.indexOf('class="challenge"') === -1) { lesOk = false; lesIssues.push(id + ' missing coding challenge block'); }
}
check(lesOk, 'all 142 lesson pages have required IDs + quiz (knew+missed, 2+) + 2 interview + flashcards + review star + 8 accordions + DSA challenges' + (lesIssues.length ? ' — ' + lesIssues.slice(0, 5).join(' | ') : ''));

/* original content preservation: every original goal/task/check text appears in its new page */
let presOk = true, presIssues = [];
const REN = RENUMBER;
for (const m of orig.MODULES) {
  for (const l of m.lessons) {
    const newId = REN[l.id];
    const t = fs.readFileSync(path.join(ROOT, 'lessons', fileFor(newId)), 'utf8');
    const tText = t.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
    const strip = function (s) { return s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); };
    const bodyText = strip(l.body);
    /* check a fingerprint: first 60 chars of stripped body text, goal, task, first check Q */
    const probes = [
      ['goal', strip(l.goal).slice(0, 60)],
      ['task', strip(l.task).slice(0, 60)],
      ['checkQ', l.checks[0][0].slice(0, 50)],
      ['h4First', (l.body.match(/<h4>([\s\S]*?)<\/h4>/) || [null, ''])[1].replace(/<[^>]+>/g, '').trim().slice(0, 50)],
      ['bodyPara', ((l.body.match(/<\/h4>\s*<p>([\s\S]*?)<\/p>/) || [null, ''])[1] || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40)]
    ];
    for (const pr of probes) {
      if (!pr[1]) continue;
      const frag = pr[1].replace(/\s+/g, ' ').trim();
      if (tText.indexOf(frag.slice(0, 40)) === -1) { presOk = false; presIssues.push(newId + ' missing ' + pr[0] + ': ' + JSON.stringify(pr[1].slice(0, 50))); }
    }
    /* all <pre> blocks preserved */
    const pres = l.body.match(/<pre>([\s\S]*?)<\/pre>/g) || [];
    for (const pre of pres) {
      const inner = pre.replace(/^<pre>/, '').replace(/<\/pre>$/, '');
      if (t.indexOf(inner.slice(0, 60)) === -1) { presOk = false; presIssues.push(newId + ' missing a <pre> block'); }
    }
  }
}
check(presOk, 'all 37 original lessons: goal/task/check/body/code preserved in new pages' + (presIssues.length ? ' — ' + presIssues.slice(0, 5).join(' | ') : ''));

/* EXTRA mistakes + interview on the 12 original M0-M2 pages */
let extraOk = true, extraIssues = [];
for (const oldId of Object.keys(orig.EXTRA)) {
  const newId = REN[oldId];
  const t = fs.readFileSync(path.join(ROOT, 'lessons', fileFor(newId)), 'utf8');
  for (const mst of orig.EXTRA[oldId].m) {
    if (t.indexOf(mst.slice(0, 40).replace(/&/g, '&amp;')) === -1) { extraOk = false; extraIssues.push(newId + ' missing mistake: ' + mst.slice(0, 40)); }
  }
  for (const pair of orig.EXTRA[oldId].i) {
    if (t.indexOf(pair[0].slice(0, 40)) === -1) { extraOk = false; extraIssues.push(newId + ' missing interview Q: ' + pair[0].slice(0, 40)); }
  }
  if (t.indexOf('common mistakes') === -1) { extraOk = false; extraIssues.push(newId + ' missing mistakes section'); }
}
check(extraOk, '12 original M0–M2 pages carry EXTRA mistakes + interview' + (extraIssues.length ? ' — ' + extraIssues.slice(0, 5).join(' | ') : ''));

/* no absolute paths (ignore <pre> code examples, which may show sample hrefs as text) */
let absOk = true;
for (const f of files) {
  const txt = fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/<pre>[\s\S]*?<\/pre>/g, '');
  if (/ (href|src)="\/[^"]/.test(txt)) { absOk = false; console.log('FAIL absolute path in ' + f); }
}
check(absOk, 'no leading-/ absolute href/src paths in built files');

/* ---- Navbar fix (Nov 2026): cache-busting, slim nav, collapsed-by-default ---- */
const cssTxt = fs.readFileSync(path.join(ROOT, 'assets/css/style.css'), 'utf8');
/* CSS must be parseable: balanced comments + braces, or whole rule blocks
   silently vanish (Nov 2026: 10 unclosed /* headers ate the navbar, XP
   badge, dropdown and filter rules — the exact bug Vikas screenshotted). */
let cssOk = true, cssIssues = [];
const opens = (cssTxt.match(/\/\*/g) || []).length, closes = (cssTxt.match(/\*\//g) || []).length;
if (opens !== closes) { cssOk = false; cssIssues.push('comment imbalance: ' + opens + ' /* vs ' + closes + ' */'); }
let depth = 0;
for (const ch of cssTxt) { if (ch === '{') depth++; else if (ch === '}') depth--; }
if (depth !== 0) { cssOk = false; cssIssues.push('brace imbalance: depth ' + depth); }
for (const rule of ['.xp-badge{', '.nav-toggle{display:none', '.nav-drop-menu{display:none', '.filter-select-wrap{display:none', '@media(max-width:1100px)']) {
  if (cssTxt.indexOf(rule) === -1) { cssOk = false; cssIssues.push('missing rule: ' + rule); }
}
check(cssOk, 'style.css parses: balanced comments/braces, navbar/XP/dropdown/filter rules present' + (cssIssues.length ? ' — ' + cssIssues.join(' | ') : ''));
const appTxt = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
let navOk = true, navIssues = [];
const samplePages = ['index.html', 'modules/d.html', 'modules/s6.html', 'lessons/d-1.html', 'lessons/s6-1.html', 'lessons/s6-15.html', 'lessons/8-4.html'];
for (const f of samplePages) {
  const t = fs.readFileSync(path.join(ROOT, f), 'utf8');
  if (t.indexOf('assets/css/style.css?v=8') === -1 && t.indexOf('../assets/css/style.css?v=8') === -1) { navOk = false; navIssues.push(f + ' missing ?v=8 on style.css'); }
  if (t.indexOf('assets/js/data.js?v=8') === -1 && t.indexOf('../assets/js/data.js?v=8') === -1) { navOk = false; navIssues.push(f + ' missing ?v=8 on data.js'); }
  if (t.indexOf('assets/js/app.js?v=8') === -1 && t.indexOf('../assets/js/app.js?v=8') === -1) { navOk = false; navIssues.push(f + ' missing ?v=8 on app.js'); }
  if (t.indexOf('>How to study</a>') !== -1 || t.indexOf('>Schedule</a>') !== -1 || t.indexOf('>Mastery check</a>') !== -1) { navOk = false; navIssues.push(f + ' still has a removed nav link'); }
  if (t.indexOf('aria-expanded="false">Show lessons') === -1 && f === 'index.html') { navOk = false; navIssues.push('index module cards not collapsed by default'); }
}
if (cssTxt.indexOf('max-width:860px') !== -1) { navOk = false; navIssues.push('style.css still has an 860px breakpoint'); }
if (cssTxt.indexOf('max-width:1100px') === -1) { navOk = false; navIssues.push('style.css missing 1100px breakpoint'); }
if (cssTxt.indexOf('.nav{flex-wrap:nowrap}') === -1 || cssTxt.indexOf('.brand{white-space:nowrap') === -1) { navOk = false; navIssues.push('style.css missing no-wrap navbar hardening'); }
if (appTxt.indexOf('isModCollapsed(mod, true)') === -1) { navOk = false; navIssues.push('app.js module cards do not default collapsed'); }
if (appTxt.indexOf('innerWidth > 1100') === -1) { navOk = false; navIssues.push('app.js resize handler still uses 860'); }
check(navOk, 'navbar fix: ?v=8 on all assets, slim nav, 1100px breakpoint, cards collapsed by default' + (navIssues.length ? ' — ' + navIssues.join(' | ') : ''));

/* ---- Nov 2026 round: theme, highlighter, practice, daily, challenges ---- */
let featOk = true, featIssues = [];
if (cssTxt.indexOf('[data-theme="light"]') === -1) { featOk = false; featIssues.push('style.css missing light theme'); }
if (cssTxt.indexOf('.tok-kw{') === -1) { featOk = false; featIssues.push('style.css missing syntax token colours'); }
if (cssTxt.indexOf('.challenge-editor{') === -1) { featOk = false; featIssues.push('style.css missing challenge editor styles'); }
if (cssTxt.indexOf('.practice-mod{') === -1) { featOk = false; featIssues.push('style.css missing practice styles'); }
if (cssTxt.indexOf('.daily-box{') === -1) { featOk = false; featIssues.push('style.css missing daily challenge styles'); }
if (cssTxt.indexOf(':focus-visible{') === -1) { featOk = false; featIssues.push('style.css missing focus-visible styles'); }
for (const fn of ['initTheme', 'initHighlight', 'initPractice', 'renderDailyChallenge', 'initChallenges', 'markChallenge', 'markDaily']) {
  if (appTxt.indexOf(fn) === -1) { featOk = false; featIssues.push('app.js missing ' + fn); }
}
if (appTxt.indexOf("S.chal = S.chal || {}") === -1 || appTxt.indexOf("S.daily = S.daily || {}") === -1) { featOk = false; featIssues.push('app.js missing chal/daily stores'); }
const practiceHtml = fs.readFileSync(path.join(ROOT, 'practice.html'), 'utf8');
if (practiceHtml.indexOf('data-page="practice"') === -1) { featOk = false; featIssues.push('practice.html missing data-page=practice'); }
if (practiceHtml.indexOf('id="practiceRoot"') === -1) { featOk = false; featIssues.push('practice.html missing #practiceRoot'); }
if (home.indexOf('href="practice.html"') === -1) { featOk = false; featIssues.push('home missing Practice link'); }
check(featOk, 'Nov 2026 features: light theme, syntax highlighting, practice page, daily challenge, coding challenges' + (featIssues.length ? ' — ' + featIssues.join(' | ') : ''));

/* ---- Anchor offset: sections must land below the sticky topbar ---- */
check(cssTxt.indexOf('scroll-padding-top:78px') !== -1 && cssTxt.indexOf('#dashboard,#lessons,#how,#mastery,#review,#timeline{scroll-margin-top:78px}') !== -1, 'anchor offset: scroll-padding + scroll-margin 78px on all home sections');

/* ---- HTTP 200 sweep ---- */
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
const server = http.createServer(function (req, res) {
  const p = decodeURIComponent(req.url.split('?')[0]);
  let fp = path.join(ROOT, p === '/' ? 'index.html' : p);
  if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); res.end('nf'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
  fs.createReadStream(fp).pipe(res);
});
server.listen(PORT, function () {
  const urls = ['/', '/practice.html'].concat(
    ORDER.map(function (k) { return '/modules/' + k.toLowerCase() + '.html'; }),
    lessonIds.map(function (id) { return '/lessons/' + fileFor(id); }),
    ['/assets/css/style.css', '/assets/js/data.js', '/assets/js/app.js']
  );
  let done = 0, bad = [];
  for (const u of urls) {
    http.get({ host: '127.0.0.1', port: PORT, path: u }, function (res) {
      if (res.statusCode !== 200) bad.push(u + ' -> ' + res.statusCode);
      res.resume();
      res.on('end', function () {
        if (++done === urls.length) {
          check(bad.length === 0, 'HTTP 200 for ' + urls.length + ' URLs (index + practice + 13 modules + 142 lessons + 3 assets)' + (bad.length ? ' — ' + bad.join(', ') : ''));
          server.close();
          console.log(failures === 0 ? '\nALL CHECKS PASSED' : '\n' + failures + ' CHECK(S) FAILED');
          process.exit(failures === 0 ? 0 : 1);
        }
      });
    }).on('error', function (e) {
      bad.push(u + ' -> error ' + e.message);
      if (++done === urls.length) {
        check(false, 'HTTP sweep error: ' + bad.join(', '));
        server.close();
        process.exit(1);
      }
    });
  }
});
