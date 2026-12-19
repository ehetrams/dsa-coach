<p align="center"><img src="docs/readme-banner.jpg" alt="Buildathon 2026 by Studio1" width="100%" /></p>

<h1 align="center">DSA Coach</h1>
<p align="center">A DSA interview coach that remembers <i>why</i> you got a question wrong, and plans your next question around it.</p>

<p align="center">
  <img src="https://img.shields.io/badge/Buildathon-2026-2f8cff?style=flat-square" alt="Buildathon 2026" />
  <img src="https://img.shields.io/badge/Problem%20statement-PS--03-f26a1b?style=flat-square" alt="PS-03" />
  <img src="https://img.shields.io/badge/Memory-Geniffy-17b26a?style=flat-square" alt="Built with Geniffy" />
</p>

## Demo

| | |
| --- | --- |
| Video (3 minutes) | _add link after recording_ |
| Live app | _add link after deploying (or run locally, below)_ |
| Slides (PDF) | [docs/slides.pdf](docs/slides.pdf) |
| Problem statement | PS-03 · Adaptive Tutoring from Past Mistakes |

## The problem

Students preparing for SDE interviews repeat the same DSA bugs (off-by-one, wrong binary-search bounds, base cases) for months. Mock tests track marks, and every new AI chat starts from zero, so nobody remembers *why* an answer was wrong.

## What we built

A practice tutor with one memory space per student. Each wrong answer is saved with the misconception behind it and the student's own reasoning. The next session opens with a question aimed at that mistake, and after two correct answers in a row the mistake is marked mastered and stops coming up. The student can see what the coach remembers and erase it with "Forget me".

## How Geniffy is used

| Step | What happens | Code |
| --- | --- | --- |
| Save | Every answer is saved as a log line: misconception tag, WRONG/RIGHT/MASTERED, time, question id, student's reasoning | [`remember()`](src/memory/index.js), [`logLine()`](src/server/progress.js) |
| Return | Student closes the session and signs in again later; the space `user_<id>` still holds the history | [`/api/login`](src/server/index.js) |
| Retrieve | `briefing()` before the coach speaks; `context()` to rebuild per-misconception state | [`recall()`, `history()`](src/memory/index.js) |
| Continue | The next question targets the open misconception; MASTERED retires it | [`/api/question`, `/api/answer`](src/server/index.js) |

- **Spaces:** one per student (`user_<id>`), id chosen by the server at sign-in, never taken from the request body
- **Data:** test data only. "Forget me" calls `forgetSpace()`. Answers are graded by the answer key; only the student's own input and the graded outcome are saved, never model guesses.

## Impact

Before: a wrong answer is a lost mark. After: it becomes a tracked misconception that is drilled until the student gets it right twice, then retired. Rule: 2 correct answers in a row retire a mistake; 4 misconception types in the starter bank.

## How it works

```
Browser (vanilla JS) --> Express server --> src/memory/index.js --> Geniffy (space user_<id>)
   answer + reasoning      grades by key        briefing() / context() / memories.add() / forgetSpace()
   <-- coach message, next question aimed at the open mistake
```

## Project structure

```
.
├── README.md  .env.example  .gitignore
├── docs/slides.pdf
├── scripts/test-memory.js     # write note -> wait -> briefing finds it -> erase
└── src/
    ├── memory/index.js        # the only code that talks to Geniffy
    ├── app/index.html         # UI
    └── server/                # Express routes, question bank, progress logic
```

## Run it locally

```bash
npm install
cp .env.example .env        # paste GENIFFY_API_KEY (from geniffy.com/app/keys)
npm run test:memory         # should print: [geniffy] history found the note: true
npm run dev                 # http://localhost:3000
```

Without a key the app falls back to a local JSON file (`[local]`), which is fine for trying the UI but **not** for the judged demo. Never commit `.env`.

## Tech stack

| Layer | Choice |
| --- | --- |
| Frontend | HTML, CSS, vanilla JavaScript |
| Backend | Node.js, Express |
| AI model | None needed: questions are curated, answers graded by key |
| Memory | Geniffy |

## Team

| Name | Role | GitHub |
| --- | --- | --- |
| Ehteram Ansari | Full-stack | |

## Submission checklist

- [ ] The demo shows save, return, retrieve and continue
- [ ] Geniffy is used in the core flow, with links to the files above
- [ ] The 3-minute video and the slides (PDF) are linked
- [x] `.env.example` is included and no keys are committed
- [ ] The developer feedback form is submitted

---
<p align="center">Built at <a href="https://www.buildathon.studio1hq.com">Buildathon 2026</a> by Studio1 · Memory by <a href="https://geniffy.com">Geniffy</a></p>
