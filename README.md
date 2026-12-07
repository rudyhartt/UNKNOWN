# SOCRATES

**An examined life. An open conversation.**

An independent, open-source philosophy curriculum for the **Advanced Learner**, created by Rudy Hartt. A quiet white-on-black interface connects lectures with primary and scholarly readings, argument exercises, seminar questions, assessments and an independent research project.

[Open SOCRATES](https://socrates-philosophy.r-hartt.chatgpt.site)

## The curriculum

Three stages connect 24 modules and 144 guided study units:

- **Foundations:** philosophical method, formal logic, Greek philosophy, Hellenistic and medieval traditions, early modern philosophy, ethics, political thought, Indian and Chinese traditions.
- **Core questions:** advanced logic, epistemology, metaphysics, mind, language, science, Kant and post-Kantian philosophy, phenomenology and existentialism.
- **Advanced inquiry:** metaethics, social and political philosophy, aesthetics, religion, global philosophy, applied ethics, advanced texts and independent research.

Lectures provide entry points. Each study unit pairs its video with substantive reading and original written work. Workload estimates include close reading, exercises, writing and revision; they are flexible planning guides, not video durations. Some primary works require library access. Linked scholarly companions remain useful starting points.

SOCRATES is not an accredited institution and does not award credit or a qualification. Inclusion of a lecture does not imply the educator's endorsement or affiliation.

## Features

- Searchable curriculum and educator-filtered lecture library.
- Privacy-enhanced YouTube embeds loaded only when the learner chooses to play.
- Direct YouTube links and source provenance for every lecture.
- Reading room, argument exercises, seminar questions and module assessments.
- Browser-local notes and progress with JSON export/import.
- Responsive layouts, keyboard access, reduced-motion support and captions when available.
- Server-side shared-password gate, signed HttpOnly/Secure session cookie, CSRF checks, cache prevention and per-isolate login throttling.

## Run locally

Requires Node 22.13 or newer. Install the pinned dependencies using the project's installer:

```sh
npm run install:ci
```

Create an **untracked** `.dev.vars` file containing your own values:

```dotenv
SITE_PASSWORD=choose-your-own-password
SESSION_SECRET=generate-a-random-secret-of-at-least-32-characters
```

Generate a session secret with `node -e 'console.log(require("node:crypto").randomBytes(48).toString("base64url"))'`.

```sh
npm run dev
npm test
npm run typecheck
npm run build
```

The password is not stored in this public repository or shipped to browsers. Production secrets are configured separately on the host. Missing secrets fail closed. Password or session-secret rotation invalidates existing sessions; logout removes the browser's cookie. Sessions expire after seven days. Cookies require HTTPS (supported browsers also allow Secure cookies on localhost).

## Hosting

The application uses React and Vinext, built into a Cloudflare-compatible Worker. It needs server execution and cannot be securely hosted as a plain GitHub Pages site. The hosted instance uses Sites; the open-source project lives in this GitHub repository.

`worker/index.ts` applies the password boundary before the application handler. `lib/auth.mjs` implements it. Keep that boundary when adapting the site. Assets contain only interface code; curriculum data is supplied by the server after authentication. The curriculum is intentionally public in source because this is an open-source project: the password controls the hosted experience, not the public curriculum or the educators' videos.

Set `SITE_PASSWORD` and `SESSION_SECRET` as secret runtime environment variables on the host before deployment. `.openai/hosting.json` identifies this particular hosted instance; forks must use a new project identity. Production secrets, local state and deployment artifacts are excluded by `.gitignore`.

Per-isolate throttling is a modest abuse control, not a distributed rate limiter. For high-traffic public deployments add host-level rate limiting and choose a strong shared password. A shared password does not provide separate learner identities. Progress and notes are never uploaded by this application.

## Content and maintenance

Curriculum data is in `data/curriculum.json`. Each module includes outcomes, prerequisites, estimated study hours, readings, an assessment and six study units. Each unit has a real YouTube video ID, educator attribution, provenance URL, reading, concepts, exercise and seminar questions.

Run `npm test` after edits. The curriculum test checks structural integrity, distinct IDs, valid prerequisites, embed IDs and source links. The authentication tests check access denial, successful login, forgery, expiry, CSRF, logout and throttling. Live video availability may change; local tests do not promise continued availability or playback in every country.

To contribute a lecture replacement, open an issue or pull request with the unit ID, replacement YouTube URL, educator and a brief explanation of academic fit. Prefer first-party university and specialist educator sources. Keep primary-text study central. Avoid broad claims that a single lecture exhausts a philosophical tradition.

## Licence and attribution

Original application code and original curriculum text: **MIT**, see [LICENSE](LICENSE).

YouTube videos, linked readings, trademarks and third-party materials remain subject to their owners' terms and licences. They are linked or embedded, not redistributed or relicensed. The repository's MIT licence does not cover them. Vendored build components retain their accompanying licences.
