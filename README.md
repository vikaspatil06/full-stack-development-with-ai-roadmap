# Full Stack Development with AI — Study Lessons

A multi-page study-lessons website: **150 lessons across 14 modules**, from true-beginner basics (HTML, CSS, JS, Python, Git, VS Code) through Node.js, Firebase, Gemini AI and Android — plus a full **DSA module** (Striver A2Z + LeetCode), an **Industry Add-Ons module** (React hooks, TypeScript, SQL deep, testing, system design, AWS, Next.js), a **Sem 6 Pre-Study module** (Distributed Systems, IoT, academic AI) and a **Bio-Rad Project module** (patent landscape & white-space finder) — built from the real Skillzify v2 stack.

- **Basics** Start From Zero — HTML, CSS, JavaScript, Python, Git & VS Code (10 lessons)
- **Module D** DSA — Data Structures & Algorithms (17 lessons): complexity, arrays, strings, recursion, linked lists, stacks/queues, sorting & binary search, trees, heaps, graphs, DP, interview simulation, sliding window, two pointers deep, greedy, bit manipulation, tries
- **Module 0** Foundations — How the Web Actually Works (11 lessons)
- **Module 1** JavaScript Deep + Modern Frontend (10 lessons)
- **Module 2** Python Fluency — The Language Skillzify Teaches & Uses (11 lessons)
- **Module 3** Backend — Node.js & Express, Properly (10 lessons)
- **Module 4** Data & Auth — Firebase, plus SQL (9 lessons)
- **Module 5** AI Engineering — From Gemini Calls to RAG Systems ★ (11 lessons)
- **Module 6** Product Tools — Editor, In-Browser Runtime & Diagrams (9 lessons)
- **Module 7** Android — Kotlin & Jetpack Compose (10 lessons)
- **Module 8** DevOps, Cloud & Shipping Like a Professional (9 lessons)
- **Module 9** Industry Add-Ons — React hooks, TypeScript, SQL deep, Vitest/Jest, system design, AWS, Docker Compose, Next.js, WebSockets, web performance (10 lessons)
- **Module S6** Sem 6 — College Pre-Study (15 lessons): Distributed Systems and Resource Management (5), Internet of Things (5), Artificial Intelligence (5) — standard topic coverage, no exact syllabus yet; studied Dec 2026 before Sem 6 starts 4 Jan 2027
- **Module P** Bio-Rad Project — Patent Landscape (8 lessons): patent basics, data sources/APIs, Python collection, pandas cleaning, TF-IDF, clustering, white-space scoring, Streamlit dashboard — the learning track for project SRJ-202610-6218

Every lesson has its own page: Watch (YouTube), Read (collapsible), Flashcards (click to flip, shuffle), Code (syntax-highlighted, with a "Try it" runner for JavaScript snippets — Python/HTML/CSS are read-only), Practice (DSA lessons include an in-browser coding challenge with expected-output checking), Check (scored quiz with instant feedback + retry, plus a bonus flashcard round), Interview, Notes — plus a ☆ Mark for review star that adds the lesson to the dashboard Review list. The dashboard also has a **Daily challenge** card (rotates by date, +5 XP), and a dedicated **Practice page** runs mixed per-module quizzes drawn from every lesson's checks and flashcards, with a results breakdown. A light/dark theme toggle sits in the top bar (dark is the default). Progress, XP (+20/lesson, +5/quiz, +5/challenge, +5/daily), notes and mastery checks save in the browser on the device you study on (localStorage only — no account, no backend).

## Timeline

**31 weeks, 9 Dec 2026 – 8 Jul 2027** (Wed-start weeks; starts the first free day after placement training, 2–8 Dec) — full-stack + DSA + Sem 6 + Bio-Rad together: full-stack lessons plus a daily 45–60 min DSA block from 9 Dec, LeetCode Weekly Contest every Sunday (first: 20 Dec), Saturday for re-solving the week's mistakes from the mistake log (re-solve after 3 and 7 days), one rest day a week. Week 1 stays light (CodeCrafters evenings to 14 Dec, Codex Community Live 12 Dec, DevFest 13 Dec, Skillzify social posting from 9 Dec); December then front-loads the Sem 6 pre-study (done by Sun 3 Jan) + Bio-Rad kickoff, with Pune Expo 22–24 Dec and the Skillzify launch kept light on Fri 1 Jan: Wk 1 kickoff (Basics start + D.1), Wk 2 Basics finish + S6.1–S6.3, Wk 3 S6.4–S6.10 (the push week), Wk 4 S6.11–S6.15 + P.1–P.2 (Sem 6 college starts Mon 4 Jan — course load lightens around college after), Wk 5 P.3–P.4 (light first college week), Wk 6–7 M0 + P.5–P.8 (Bio-Rad MVP; QUASAR 5.0 finale 23–24 Jan weekend off), Wk 8–10 M1, Wk 11–12 M2, Wk 13–15 M3, Wk 16–17 M4 (DSA interview simulation), Wk 18–20 M5 (the core AI month) + DSA patterns (D.13–D.17), Wk 21 M6, Wk 22–24 M7, Wk 25–27 M8, Wk 28–30 M9 + capstone (Skillzify Mini rebuild), Wk 31 final pass + applications. React, SQL and AWS are honestly flagged as industry add-ons — they are not in Skillzify itself.

## Structure

```
index.html                  Dashboard home (progress ring, XP + level bar, DSA progress + "DSA today" card,
                            Daily challenge card, Review list, search, track filters + mobile filter dropdown,
                            collapsible module cards, timeline)
practice.html               Mixed per-module practice quizzes with results breakdown
modules/b.html … p.html     Module overviews (14) with lesson lists, progress + 3-point mastery self-check, Jump-to-lesson dropdown
modules/d.html              DSA module overview
lessons/b-1.html … p-8.html One page per lesson (150 total), prev/next flows Basics → DSA → M0 → … → M9 → S6 → P
assets/css/style.css        Dark Skillzify-style theme + light theme (original palette + YouTube buttons, quiz, toast,
                            compact layout, accordions, flashcards, dropdowns, runner, syntax highlighting)
assets/js/data.js           Generated: window.FSAI — all 150 lessons (title, subtopics, track, video, checks, flashcards)
assets/js/app.js            Shared progress engine (localStorage keys fsai_progress_v2 / fsai_notes_v2 / fsai_theme)
data/                       Source data: original MODULES+EXTRA, new-lesson batches (A/B/C/D/E/F), DSA lessons, YouTube link JSONs
build.js                    Generator — reads data/, writes every page
verify.js                   Verification — HTTP 200 sweep, YouTube button check, prev/next chain, stale counts,
                            accordions/flashcards/quiz/review-star/theme/practice/challenge checks
original-index-backup.html  Verbatim copy of the original single-page site (180 KB, 37 lessons)
```

All links are relative, so the site works under `/full-stack-development-with-ai-roadmap/` on GitHub Pages.

## Rebuild

```bash
node build.js    # regenerates index.html, practice.html, modules/*.html, lessons/*.html, assets/js/data.js, assets/css/style.css
node verify.js   # checks all pages return 200, all 150 Watch buttons carry the right YouTube URL,
                 # the prev/next chain, data.js contents, and that no stale counts remain
```

Do not hand-edit generated pages — change the data in `data/` or the templates in `build.js` and rebuild.

## Run locally

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080

## Live site

Deployed with GitHub Pages from `main`.
