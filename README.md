# ReflectBridge

ReflectBridge helps people strengthen how they reason through decisions, assumptions, and relationships. A coach guides the practice by choosing exercises and reviewing evidence, while the learner works independently at their own pace.

**[Open the live application](https://reflectbridge-sai.vercel.app/)** · **[Watch the narrated walkthrough](https://reflectbridge-wysa-sai.top10saispecial.chatgpt.site/)** · **[Read the product and design notes](https://reflectbridge-wysa-sai.top10saispecial.chatgpt.site/assignment.pdf)**

## How it works

1. A coach creates an account and shares their unique six-digit invite code. A learner uses the code when signing up. One coach can follow multiple learners individually.
2. The coach chooses a reasoning skill, two scenarios, and a reflection prompt. The learner makes decisions and explains their thinking in the first scenario.
3. The learner sees the coach's prompt and then tackles a different scenario independently. The coach can compare choices, explanations, total scores, and the focus skill across both attempts.
4. The coach reviews recent activity and can ask Gemini for three weekly practice options. After previewing the daily questions, the coach selects a plan for that learner.
5. The learner completes daily challenges. The coach reads each submitted response and records whether the skill was demonstrated or needs more practice. The cycle can continue with a new plan.

Coach and learner interact through exercises and structured reviews. Private journal entries and Pip conversations are excluded from the coach's view.

## Features

- **Coach workspace** — learner roster, individual progress, challenge assignment, reasoning evidence, game results, weekly plan selection and daily reviews.
- **Learner practice** — paired scenarios, daily challenges and three short games covering facts, perspective and decisions.
- **Pip** — a conversational companion connected to Gemini, with links to guided activities when appropriate.
- **Reflection toolkit** — Assumptions Lab, Control & Influence Map, Reframe, Change Companion and a breathing exercise.
- **Progress** — completed activity history, experience points and levels. XP represents participation. Reasoning evidence and coach reviews support assessment of the skill itself.
- **Accounts and privacy** — separate coach and learner accounts, invite-based pairing and private reflections.

The activities are formative practice. Scores use predefined choices and do not establish a clinical or validated measure of cognitive or emotional ability.

## Try the walkthrough

The application offers a demo where you can switch between the two roles. The walkthrough uses fictional examples.

1. Open the [live application](https://reflectbridge-sai.vercel.app/), switch to the coach view and select **Design challenge**. Choose the scenario pair, focus and prompt, then assign it.
2. Switch to the learner view, start the challenge and submit your choices and explanation. Read the reflection prompt and complete the independent round.
3. Return to the coach view and open **Evidence** to compare the reasoning and focus scores.
4. Explore the learner's practice games, toolkit, Pip, journal and progress. In the coach workspace, review results and explore the next seven-day plan.
5. To try separate accounts, leave the demo and create a coach account. Copy its invite code, then register a learner in another browser session. Refresh the coach dashboard to see the learner. Role switching is available in the demo.

The live app includes contextual Pip suggestions. After a few exchanges, Pip can offer a relevant activity. Explicit tool requests work immediately, and requests to just listen suppress suggestions.

## Run locally

Use Node.js 24 and npm.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The local app uses SQLite by default and creates `reflect.db`. Set `DB_PATH` to choose another database location. Local practice works without AI or Supabase credentials. Keep database files and credentials out of Git.

For production mode, run `npm run build` followed by `npm start`. With a local server running, `npm test` runs an integration suite that creates synthetic accounts. Set `BASE_URL` when using a port other than 3000, and run the test against an isolated instance.

## Architecture

The application uses Next.js, TypeScript and Tailwind CSS. Server routes enforce session and roster checks, store learner events, calculate results and filter private activity from coach responses. SQLite supports local use. The hosted application uses Supabase Auth and Postgres, and Gemini supports Pip, guided reflections and proposed coaching plans.

- `app/page.tsx` and `app/coaching.tsx` contain the main role experiences.
- `app/api/route.ts` handles application actions, authorization and AI requests.
- `app/api/store.ts` and `schema.sql` define storage access and the database policy setup.
- `app/content.ts`, `app/weekly.ts` and `app/experience.ts` define exercises, weekly reports and progress.
- `supabase/functions/reflectbridge-signup` contains the hosted signup function.
- `test.mjs` covers role boundaries, private data, scoring and plan behavior.

## Configuration and current limits

Set server-side `GEMINI_API_KEY` to enable AI features, and optionally set `GEMINI_MODEL`. The hosted Supabase configuration uses `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and a server-only `RB_SERVER_KEY`. For a fresh project, apply `schema.sql` after replacing its placeholder with the SHA-256 digest of the server key, and deploy the signup function with the required secrets. Set `SECURE_COOKIE=true` when serving over HTTPS. The hosted signup flow confirms accounts without email verification.

The prototype has been exercised with synthetic accounts. Further work includes rate limiting, account recovery, privacy and retention controls, AI safety testing, and evaluating learning outcomes with real users. Avoid submitting sensitive personal information during evaluation.
