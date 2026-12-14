# ReflectBridge

[Open the live demo](https://reflectbridge-sai.vercel.app/)

The coach can also compare three proposed weekly plans, publish one and review daily reasoning. The learner gets a scheduled exercise each day. The repository includes a newer Pip suggestion flow than the hosted demo.

A working prototype for Wysa problem 1, coaching without a conversation. A coach configures an exercise for a learner. They never share a chat or comment thread. The product separates a human coaching plan, private practice and scored evidence.

## Run locally

Use Node.js 24 with npm. Run `npm ci`, then `npm run dev` and visit http://localhost:3000. For production mode use `npm run build` followed by `npm start`. No API credentials are required. The default server uses node:sqlite in reflect.db. Set DB_PATH to change that path. Keep the database on a persistent, writable filesystem.

## Walkthrough

1. A first visit creates an isolated demo. Select **Switch to coach**, then **Design challenge**. Pick a scenario pair, skill and prompt. Assign it.
2. **Switch to learner**. Start the challenge, make three choices and write down your reasoning. Review the selected prompt, then try the second scenario. Scores appear after both attempts.
3. In the coach dashboard compare the total and focus scores and read the explanations. Assign the next pair. The first missed skill in the latest independent attempt is suggested.
4. Try **Practice games** for the daily round. Ask Pip for help with stress or an assumption. Open a suggested activity, or write privately. The coach sees game results, never the private journal or Pip thread.
5. For two separate users, use the profile at bottom left to leave the demo. Create a Coach account. Copy its invite code. In another browser profile leave the demo and sign up as a Learner with that code. Use Refresh on the coach dashboard to load the roster. Assign a pair. Reload the learner dashboard or use the bell to refresh. Only demo sessions support role switching.

## Implementation

Next.js App Router, TypeScript, Tailwind CSS, custom SVGs. The app/api route verifies the server session and team relationship on each request. It keeps a per-learner event log, calculates scores, links attempts to a plan and filters private events before returning coach data. SQLite sessions use an HTTP-only cookie with a random identifier, and local passwords are salted with scrypt. Local email addresses are unverified.

- The first choice in each authored option pair represents the intended skill. The UI varies the position. The target skill has weight 50 and the others 25 each. Binary options simplify review but make guessing possible. The client contains the items and keys, so use this for formative practice only.
- The three paired scenarios cover work decisions and interpersonal situations. A game has two sets of three cards. Daily practice rotates by local day. A five-day goal, streak and badges represent participation.
- Pip uses keyword routing, a practice recommendation from the latest attempt and built-in reflection prompts by default. Inspired by the action routing in Saispecial/SoloLvlUpApollo. No nurse assessments or training curriculum were imported.
- The demo and the walkthrough use fictional data. No user study has been run.

## Optional hosted services

Keep credentials server-side in .env.local or equivalent secret storage. Restart after changing them.

- GEMINI_API_KEY enables structured replies, guided reflections and weekly plan suggestions. GEMINI_MODEL overrides the default in app/api/route.ts. Pip uses up to six recent exchanges. The coach selects the plan and the server calculates scores.
- Use SECURE_COOKIE=true over HTTPS. Use fictional examples for this prototype. Rate limits, account recovery, retention controls and AI safety evaluation are future work.

## Verification

With the server running on port 3000, `npm test` runs a separate-account integration suite. Set BASE_URL to override the test URL. Run on an isolated local instance because the suite creates synthetic accounts and events.

On Vercel without SUPABASE_URL the app runs in single-browser demonstration mode. Both views share localStorage, including private sample entries. Use fictional data only. Local SQLite and configured Supabase mode support separate accounts.

The Mumbai deployment uses SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and a server-only RB_SERVER_KEY. For a fresh project generate a random 32-byte hex string for RB_SERVER_KEY, then hash that string as UTF-8 using SHA-256 and insert its hex digest in schema.sql. This lets the Vercel backend read and append events through RLS. Enable email and password auth, set the Supabase site URL and allow https://reflectbridge-sai.vercel.app/ for email confirmation.

Hosted signups use the ReflectBridge signup Edge Function through the same server-only credential as database access. The function creates an immediately confirmed Supabase Auth user, then the app signs in with email and password. Learners still need a valid coach invite code. New coaches receive a unique six-digit code. Existing codes continue to work.
