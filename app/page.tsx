"use client";
import { useState, useEffect, useRef } from "react";
import {
  LayoutDashboard,
  Mountain,
  Gamepad2,
  Shapes,
  BookOpen,
  ChartNoAxesCombined,
  ArrowRight,
  ArrowUp,
  CalendarDays,
  Clock3,
  Target,
  Flame,
  ChevronRight,
  ChevronsUpDown,
  Repeat2,
  Lightbulb,
  Wind,
  ScanEye,
  Compass,
  RefreshCw,
  Sparkles,
  X,
  Check,
  Medal,
  Lock,
  LogOut,
  Menu,
  Sun,
  Flag,
  Users,
  NotebookPen,
  Brain,
  Plus,
  MessageCircle,
  Bell,
} from "lucide-react";
import { Coaching } from "./coaching";
import { Bridge, Art, Pip } from "./art";
import { Settings, Trophy } from "lucide-react";
import { ProgressSummary, SettingsPage, experience } from "./progress";
import { games, rounds } from "./games";
import {
  cases,
  prompts,
  skills,
  questions,
  tools,
  hints,
  order,
} from "./content";
function storageRead(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function storageWrite(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Storage is optional for Supabase sessions. */
  }
}
const nav = [
  "Dashboard",
  "Challenges",
  "Practice games",
  "Toolkit",
  "Journal",
  "Progress",
  "Settings",
];
const icons = [
  LayoutDashboard,
  Mountain,
  Gamepad2,
  Shapes,
  BookOpen,
  ChartNoAxesCombined,
  Settings,
];
const toolIcons = [Lightbulb, Compass, ScanEye, RefreshCw, Wind];
const date = (t: number) =>
  new Date(t).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
const Brand = () => (
  <div className="brand">
    <Bridge />
    ReflectBridge
  </div>
);
const first = { type: "plan", id: "starter", c: 0, focus: 0, cue: 0 };
export default function Home() {
  const [data, set] = useState<any>(),
    [page, go] = useState(0),
    [modal, show] = useState(""),
    [error, err] = useState(""),
    [busy, wait] = useState(false),
    [menu, toggle] = useState(false),
    [signup, sign] = useState(false),
    [role, choose] = useState("Learner");
  const [task, setTask] = useState("");
  const [game, play] = useState(0),
    [tool, setTool] = useState(0),
    [answers, pick] = useState<number[]>([]),
    [reason, write] = useState(""),
    [message, say] = useState(""),
    [focus, change] = useState(0),
    [c, select] = useState(0),
    [cue, hint] = useState(0),
    [seconds, tick] = useState(60),
    [running, start] = useState(false);
  useEffect(() => {
    if (!data?.role) return;
    const refresh = () => {
      if (
        !busy &&
        !modal &&
        document.visibilityState === "visible" &&
        (page === 0 || page === 1)
      )
        api();
    };
    const timer = setInterval(() => {
      if (Math.floor((Date.now() + 19800000) / 86400000) !== data.today)
        refresh();
    }, 30000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [data, page, modal, busy]);
  const [typing, setTyping] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [pending, setPending] = useState("");
  useEffect(() => {
    if (!message) {
      setTyping(false);
      return;
    }
    setTyping(true);
    setSpeaking(false);
    const timer = setTimeout(() => setTyping(false), 1100);
    return () => clearTimeout(timer);
  }, [message]);
  useEffect(() => {
    if (!speaking) return;
    const timer = setTimeout(() => setSpeaking(false), 3500);
    return () => clearTimeout(timer);
  }, [speaking]);
  const completion = useRef("");
  const bottom = useRef<HTMLDivElement>(null),
    init = useRef(false);
  async function api(op = "load", extra: any = {}, after?: () => void) {
    wait(true);
    err("");
    try {
      const r = await fetch("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          history:
            data?.browserDemo || !data
              ? JSON.parse(storageRead("rbHistory") || "[]")
              : undefined,
          completion: ["game", "journal", "reflect"].includes(op)
            ? completion.current
            : undefined,
          op,
          view: data?.role,
          learner: data?.role === "Coach" ? data.id : undefined,
          ...extra,
        }),
      });
      const value = await r.json();
      if (value.error) {
        err(value.error);
        return;
      }
      if (value.login && op === "load" && !storageRead("visited")) {
        storageWrite("visited", "1");
        await api("demo");
        return;
      }
      if (value.login) {
        say("");
        write("");
        setTask("");
        open();
        go(0);
      }
      if (value.browserDemo)
        storageWrite("rbHistory", JSON.stringify(value.history));
      if (value.role === "Learner" && value.id) {
        const { level, total } = experience(value.events);
        storageWrite("rb:xp:" + value.id, JSON.stringify({ level, total }));
      }
      set(value);
      after?.();
    } catch {
      err("Could not connect. Please try again.");
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    if (!init.current) {
      init.current = true;
      api();
    }
  }, []);
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [modal, data, pending]);
  useEffect(() => {
    if (running && seconds === 0 && modal === "tool") {
      start(false);
      api(
        "journal",
        { note: "Completed one minute of breathing.", tool: 4 },
        () => open("saved"),
      );
    }
    if (running && seconds && modal === "tool") {
      const timer = setTimeout(() => tick(seconds - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [running, seconds, modal]);
  function open(m = "") {
    if (["note", "tool", "game"].includes(m))
      completion.current = crypto.randomUUID();
    if (m === "note") setTask("");
    show(m);
    err("");
    toggle(false);
  }
  function visit(i: number) {
    go(i);
    open();
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        show("");
        toggle(false);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  if (!data)
    return (
      <center className="welcome">
        <Brand />
        {error && <button onClick={() => api()}>{error}</button>}
      </center>
    );
  if (data.login)
    return (
      <div className="welcome">
        <form
          className="panel stack"
          onSubmit={(e) => {
            e.preventDefault();
            api(
              signup ? "signup" : "login",
              { ...Object.fromEntries(new FormData(e.currentTarget)), role },
              () => visit(0),
            );
          }}
        >
          <Brand />
          <h2>{signup ? "Create an account" : "Welcome back"}</h2>
          {signup && (
            <>
              <select
                aria-label="Role"
                value={role}
                onChange={(e) => choose(e.target.value)}
              >
                <option>Learner</option>
                <option>Coach</option>
              </select>
              <input required name="name" placeholder="Full name" />
              {role === "Learner" && (
                <input
                  required
                  name="code"
                  placeholder="Coach invite code"
                  autoComplete="off"
                  aria-label="Coach invite code"
                />
              )}
            </>
          )}
          <input type="email" required name="email" placeholder="Email" />
          <input
            required
            type="password"
            name="password"
            minLength={8}
            placeholder="Password (8+ characters)"
          />
          {error && <p role="alert">{error}</p>}
          <button className="primary" disabled={busy}>
            {signup ? "Create account" : "Sign in"}
          </button>
          <button
            type="button"
            onClick={() => {
              sign(!signup);
              err("");
            }}
          >
            {signup ? "Sign in instead" : "Create account"}
          </button>
          <button
            type="button"
            className="link"
            onClick={() => api("demo", {}, () => visit(0))}
          >
            Try a fresh demo
          </button>
        </form>
      </div>
    );
  const { name, events: all, team, id, demo } = data,
    coach = data.role === "Coach";
  const list = (t: string) => all.filter((a: any) => a.type === t);
  const plan = list("plan").at(-1) || first,
    attempts = list("attempt"),
    pair = attempts.filter((a: any) => a.plan === plan.id),
    step = pair.length,
    active = plan.c ^ (step % 2),
    done = step === 2;
  const gamesPlayed = list("game"),
    notes = list("journal"),
    chat = list("chat");
  const stats = experience(all);
  const settingsPage = coach ? 3 : 6;
  const stamp = (t: number) =>
    date(t) +
    " · " +
    new Date(t).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: data.clock !== "24",
    });
  const now = new Date(),
    today = now.getDay() || 7;
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - today + 1 + i);
    return date(+d);
  });
  const dates = new Set(
    [...gamesPlayed, ...attempts, ...notes, ...list("daily")].map((e) =>
      date(e.time),
    ),
  );
  let streak = 0;
  const day = new Date();
  if (!dates.has(date(+day))) day.setDate(day.getDate() - 1);
  while (dates.has(date(+day))) {
    streak++;
    day.setDate(day.getDate() - 1);
  }
  const count = days.filter((d) => dates.has(d)).length;
  const dailyGame =
    Math.floor(
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000,
    ) % 3;
  const dailyDone = gamesPlayed.some(
    (g: any) => g.game === dailyGame && date(g.time) === date(+now),
  );
  const nextSkill = pair.at(-1)?.answers.findIndex((x: number) => x === 1);
  function startGame(i: number) {
    play(i);
    pick([]);
    open("game");
  }
  function startTool(i: number) {
    setTool(i);
    start(false);
    tick(60);
    open("tool");
  }
  function challenge() {
    pick([]);
    write("");
    open(done ? "results" : step ? "cue" : "attempt");
  }
  function assignment() {
    select((plan.c + 2) % 6);
    change(nextSkill >= 0 ? nextSkill : plan.focus);
    hint(0);
    open("assign");
  }
  async function send() {
    if (!message.trim() || busy) {
      open("chat");
      return;
    }
    open("chat");
    setPending(message);
    say("");
    let delivered = false;
    await api("chat", { message }, () => {
      delivered = true;
      setSpeaking(true);
    });
    if (!delivered) say(message);
    setPending("");
  }
  function action(a: number, target: number) {
    if (a < 5) startTool(a);
    else if (a === 5) open("note");
    else startGame(target);
  }
  const phase = pending
    ? "thinking"
    : typing
      ? "listening"
      : speaking
        ? "speaking"
        : "idle";
  const mascot = (
    <Pip
      phase={phase}
      expression={
        phase === "speaking"
          ? chat.at(-1)?.expression
          : phase === "listening"
            ? "curious"
            : "warm"
      }
    />
  );
  const input = (
    <form
      className="chatinput"
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      <input
        readOnly={!!pending}
        aria-label="Message Pip"
        placeholder="Ask Pip anything..."
        maxLength={1500}
        value={message}
        onChange={(e) => say(e.target.value)}
      />
      <button aria-label="Send message" disabled={busy} type="submit">
        <ArrowUp size={18} />
      </button>
    </form>
  );
  const waiting = !demo && !list("plan").length;
  const hero = waiting ? (
    <section className="hero">
      <div className="tag">Daily practice</div>
      <h2>{games[dailyGame]}</h2>
      <p>
        Your coach hasn’t assigned a challenge yet. Try today’s practice round.
      </p>
      <button className="primary mt-4" onClick={() => startGame(dailyGame)}>
        Play now <ArrowRight size={17} />
      </button>
    </section>
  ) : (
    <section className="hero">
      <div className="tag">
        <Flag size={15} fill="currentColor" />
        {done
          ? "Challenge complete"
          : step
            ? "Independent round"
            : "Today’s challenge"}
      </div>
      <h2>{cases[active][0]}</h2>
      <p>
        {done
          ? "Compare your first and independent decisions."
          : step
            ? "Apply the same skill to a new situation."
            : [
                "Separate facts from assumptions and decide what to do next.",
                "Check the evidence before changing course.",
                "Look beyond a first impression and consider another perspective.",
                "Explore why an event fell short of expectations.",
                "Find the cause of a growing backlog.",
                "Respond thoughtfully to an unexpected change.",
              ][active]}
      </p>
      <div className="meta">
        <Clock3 /> {step === 1 ? "3" : "5"} min <span />
        <Target /> {skills[plan.focus]}
      </div>
      <button className="primary" onClick={challenge}>
        {done ? "See results" : step ? "Continue challenge" : "Start challenge"}
        <ArrowRight size={18} />
      </button>
    </section>
  );
  const practice = (
    <section>
      {page === 2 && (
        <div className="panel stack mb-6">
          <div className="mini">
            {dailyDone ? "Daily practice complete" : "Daily practice"}
          </div>
          <h2>{games[dailyGame]}</h2>
          <p>{prompts[dailyGame][0]}</p>
          <button className="primary" onClick={() => startGame(dailyGame)}>
            {dailyDone ? "Play again" : "Start today’s round"}
          </button>
        </div>
      )}
      <div className="heading">
        <h2>{page === 2 ? "All games" : "Practice games"}</h2>
        {page === 0 && (
          <button className="link" onClick={() => visit(2)}>
            View all <ArrowRight />
          </button>
        )}
      </div>
      <div className="tiles">
        {games.map((g, i) => (
          <button
            key={i}
            className={"tile color" + i}
            onClick={() => startGame(i)}
          >
            <Art i={i} />
            <strong>{g}</strong>
            <small>{skills[i]}</small>
            <footer>
              <Clock3 size={14} /> 2 min{" "}
              <span>
                <ArrowRight size={16} />
              </span>
            </footer>
          </button>
        ))}
      </div>
    </section>
  );
  const toolkit = (
    <section>
      <div className="heading">
        <h2>{page === 3 ? "All tools" : "Quick tools"}</h2>
        {page === 0 && (
          <button className="link" onClick={() => visit(3)}>
            View all <ArrowRight />
          </button>
        )}
      </div>
      <div className="tools">
        {tools.slice(0, page === 3 ? 5 : 3).map((t, i) => {
          const Icon = toolIcons[i];
          return (
            <button key={t} onClick={() => startTool(i)}>
              <span className={"color" + (i % 3)}>
                <Icon size={21} />
              </span>
              {t}
              <ChevronRight size={16} />
            </button>
          );
        })}
      </div>
    </section>
  );
  const week = (
    <section className="panel week">
      <div className="heading">
        <h2>This week</h2>
        <span className="streak">
          <Flame size={16} fill="#f78942" />
          {streak} day{streak !== 1 ? "s" : ""}
        </span>
      </div>
      <div className="days">
        {days.map((d, i) => (
          <div key={d} className={today === i + 1 ? "current" : ""}>
            <small>{"MTWTFSS"[i]}</small>
            <span className={dates.has(d) ? "filled" : ""}>
              {dates.has(d) ? <Check size={16} /> : new Date(d).getDate()}
            </span>
          </div>
        ))}
      </div>
      <div className="flex justify-between">
        <small>Weekly goal</small>
        <b>{Math.min(count, 5)} / 5 days</b>
      </div>
      <div className="bar">
        <div style={{ width: Math.min(count * 20, 100) + "%" }} />
      </div>
    </section>
  );
  const companion = (
    <section className="pip panel">
      <button onClick={() => open("chat")}>
        <div className="mini">
          <Sparkles size={16} /> Your companion
        </div>
        {modal === "chat" ? <Pip /> : mascot}
        <h2>Hi, I’m Pip!</h2>
        <p>
          {data.gemini
            ? "AI chat via Gemini. Keep sensitive details private."
            : "Let’s think through a challenge or find a tool for how you feel."}
        </p>
      </button>
      {input}
    </section>
  );
  const journal = (
    <section className="panel stack">
      <div className="heading">
        <h2>Private reflections</h2>
        <button className="link" onClick={() => open("note")}>
          <Plus />
          New entry
        </button>
      </div>
      <small className="flex items-center gap-2">
        <Lock size={15} /> Your coach can’t see your journal or chats.
      </small>
      {notes.length === 0 && <p>What’s something you saw differently today?</p>}
      {notes
        .slice()
        .reverse()
        .map((n: any) => (
          <article key={n.id}>
            <b>
              {tools[n.tool] || "Reflection"} · {stamp(n.time)}
            </b>
            <p className="whitespace-pre-wrap">{n.note}</p>
            {n.feedback && (
              <blockquote className="whitespace-pre-wrap">
                <strong>Pip · Gemini</strong>
                <p>{n.feedback}</p>
              </blockquote>
            )}
          </article>
        ))}
    </section>
  );
  function evidence(a: any) {
    return (
      <article className="stack" key={a.id}>
        <div className="heading">
          <small>
            {a.step ? "Independent" : "First attempt"} · {date(a.time)}
          </small>
          <strong>{a.score}/100</strong>
        </div>
        <h3>{cases[a.c][0]}</h3>
        <p>{cases[a.c][1]}</p>
        {a.answers.map((x: number, i: number) => (
          <div key={i}>
            <b className={x ? "miss" : "hit"}>
              {skills[i]} · {x ? 0 : i === a.focus ? 50 : 25}/
              {i === a.focus ? 50 : 25}
            </b>
            <p>{cases[a.c][2 + 2 * i + x]}</p>
          </div>
        ))}
        <blockquote>“{a.reason}”</blockquote>
        {!a.step && (
          <small>Reflection prompt · {prompts[a.focus][a.cue]}</small>
        )}
      </article>
    );
  }
  const history = (
    <section className="panel stack">
      <h2>Reasoning evidence</h2>
      <p>
        Three choices determine the score. The coach’s focus counts for 50
        points, the other skills for 25 each. Explanations are for human review.
      </p>
      {!attempts.length && (
        <small>Waiting for the first challenge submission.</small>
      )}
      {[...new Set<string>(attempts.map((a: any) => a.plan))]
        .reverse()
        .map((key) => {
          const group = attempts.filter((a: any) => a.plan === key);
          return (
            <div className="stack" key={key}>
              <strong>
                Total score · {group[0].score} → {group[1]?.score ?? "Pending"}
              </strong>
              <small>
                Focus · {skills[group[0].focus]} ·{" "}
                {group
                  .map((a: any) =>
                    a.answers[a.focus] === 0 ? "50/50" : "0/50",
                  )
                  .join(" → ")}
              </small>
              <div className="pair">{group.map(evidence)}</div>
            </div>
          );
        })}
    </section>
  );
  const gameLog = (
    <section className="panel stack">
      <h2>Game scores</h2>
      <small>
        Correct choices per three-card round. Game scores are separate from
        challenge results.
      </small>
      {gamesPlayed.length ? (
        gamesPlayed
          .slice()
          .reverse()
          .map((g: any) => (
            <div className="heading" key={g.id}>
              <b>
                {games[g.game]} · {date(g.time)}
              </b>
              <strong>{g.score}/3</strong>
            </div>
          ))
      ) : (
        <p>No rounds played yet.</p>
      )}
    </section>
  );
  const weekly = (
    <Coaching key={data.role + id} data={data} api={api} busy={busy} />
  );
  const coachPage = (
    <div className="stack">
      <section className="panel stack">
        <div className="heading">
          <h2>Your learners</h2>
          <button className="link" onClick={() => api()}>
            <RefreshCw /> Refresh
          </button>
        </div>
        <p>
          Review each learner’s week, assess their reasoning and choose which
          seven challenges they receive next.
        </p>
        {data.code && (
          <p>
            Your invite code for learner signup · <b>{data.code}</b>
          </p>
        )}
        {team.length ? (
          <select
            disabled={busy}
            value={id}
            onChange={(e) => api("load", { learner: e.target.value })}
          >
            {team.map((t: any) => (
              <option value={t.room} key={t.room}>
                {t.name}
              </option>
            ))}
          </select>
        ) : (
          <p>Share the code at signup to connect a learner.</p>
        )}
      </section>
      {id && (
        <>
          {weekly}
          <section className="panel stack plan">
            <div className="tag">
              <Target size={16} />
              {waiting ? "Optional paired challenge" : "Paired challenge"}
            </div>
            <h2>
              {cases[plan.c][0]} → {cases[plan.c ^ 1][0]}
            </h2>
            <b>
              {skills[plan.focus]} · {step}/2 rounds
            </b>
            <p>
              Guidance after the first attempt · {prompts[plan.focus][plan.cue]}
            </p>
            {step === 1 ? (
              <small>
                This plan is locked until the independent round is submitted.
              </small>
            ) : (
              <button className="primary" onClick={assignment}>
                {done ? "Assign next challenge" : "Design challenge"}
                <ArrowRight size={17} />
              </button>
            )}
          </section>
          {history}
          {gameLog}
        </>
      )}
    </div>
  );
  const currentGame = rounds[game].slice(
    (gamesPlayed.filter((g: any) => g.game === game).length % 2) * 3,
  );
  const title =
    page === settingsPage
      ? "Settings"
      : coach
        ? "Coach dashboard"
        : page
          ? nav[page]
          : "Good " +
            (now.getHours() < 12
              ? "morning"
              : now.getHours() < 17
                ? "afternoon"
                : "evening") +
            ", " +
            name.split(" ")[0] +
            "!";
  const idx = answers.length;
  const q = modal === "game" ? currentGame[idx] : null;
  return (
    <div className="shell">
      {menu && <div className="shade mobile" onClick={() => toggle(false)} />}
      <aside className={menu ? "visible" : ""}>
        <Brand />
        <nav>
          {(coach
            ? ["Dashboard", "Evidence", "Game scores", "Settings"]
            : nav
          ).map((n, i) => {
            const Icon = coach
              ? [LayoutDashboard, NotebookPen, Gamepad2, Settings][i]
              : icons[i];
            return (
              <button
                key={n}
                className={page === i ? "active" : ""}
                onClick={() => visit(i)}
              >
                <Icon />
                {n}
              </button>
            );
          })}
        </nav>
        {!coach && (
          <button className="piplink" onClick={() => open("chat")}>
            <Pip />
            Chat with Pip
            <Sparkles size={15} />
          </button>
        )}
        <div className="spacer" />
        {demo && (
          <button
            className="switch"
            onClick={() =>
              api(
                "load",
                { view: coach ? "Learner" : "Coach", learner: undefined },
                () => visit(0),
              )
            }
          >
            <Repeat2 size={18} />
            Switch to {coach ? "learner" : "coach"}
          </button>
        )}
        <button className="profile" onClick={() => open("profile")}>
          <span>
            {name
              .split(" ")
              .map((x: string) => x[0])
              .join("")
              .slice(0, 2)}
          </span>
          <div>
            <strong>{name}</strong>
            <small>
              {data.role}
              {demo ? " · Demo" : ""}
            </small>
          </div>
          <ChevronsUpDown size={17} />
        </button>
      </aside>
      <main>
        {demo && !data.browserDemo && (
          <button
            className="link mb-3"
            onClick={() => api("logout", {}, () => visit(0))}
          >
            Demo · Sign in or create a coach or learner account <ArrowRight />
          </button>
        )}
        {data.browserDemo && (
          <small className="block mb-3">
            Interactive demo · Both roles share this browser. Use sample data
            only.
          </small>
        )}
        <header>
          <button
            className="mobile"
            onClick={() => toggle(true)}
            aria-label="Menu"
          >
            <Menu />
          </button>
          <h1>{title}</h1>
          {!coach && !page && <Sun className="sun" />}
          <div className="spacer" />
          {!coach && page === 0 && (
            <button className="level" onClick={() => visit(5)}>
              <Trophy size={17} />
              Level {stats.level}
              <span>{stats.total} XP</span>
            </button>
          )}
          <div className="date">
            <CalendarDays size={17} />
            {now.toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
            })}
          </div>
          <button
            className="bell"
            aria-label="Updates"
            onClick={() => open("updates")}
          >
            <Bell size={20} />
          </button>
        </header>
        {error && !modal && <p role="alert">{error}</p>}
        {page === settingsPage ? (
          <SettingsPage
            name={name}
            clock={data.clock || "12"}
            role={data.role}
            busy={busy}
            save={(values, done) => api("settings", values, done)}
          />
        ) : coach ? (
          <div className="stack">{[coachPage, history, gameLog][page]}</div>
        ) : (
          <div className="columns">
            <div className="left stack">
              {
                [
                  <>
                    {weekly}
                    {(!waiting || !list("week").length) && hero}
                    {practice}
                    {toolkit}
                  </>,
                  <>
                    {weekly}
                    {(!waiting || !list("week").length) && hero}
                    {history}
                  </>,
                  <>
                    {practice}
                    {gameLog}
                  </>,
                  <>
                    {toolkit}
                    {journal}
                  </>,
                  journal,
                  <>
                    <ProgressSummary stats={stats} stamp={stamp} />
                    <section className="panel stack">
                      <h2>Badges</h2>
                      {[
                        "First round",
                        "Independent thinker",
                        "Five active days",
                      ].map((b, i) => (
                        <div key={i} className="flex gap-3 items-center">
                          {[
                            gamesPlayed.length || attempts.length,
                            attempts.some((a: any) => a.step),
                            dates.size >= 5,
                          ][i] ? (
                            <Medal color="#e06833" />
                          ) : (
                            <Lock size={16} />
                          )}
                          {b}
                        </div>
                      ))}
                    </section>
                    {history}
                    {gameLog}
                  </>,
                ][page]
              }
            </div>
            <div className="rail stack">
              {week}
              {companion}
              <button
                className="journalLink panel"
                onClick={() => open("note")}
              >
                <NotebookPen size={21} />
                Quick reflection
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </main>
      {modal && (
        <div
          className="shade"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) open();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            className="dialog stack"
            key={modal}
          >
            <div className="heading">
              <b className="mini">
                {
                  (
                    {
                      attempt: step ? "Independent round" : "First attempt",
                      cue: "Coach-guided reflection",
                      results: "Challenge results",
                      game: "Practice game",
                      won: "Round complete",
                      chat: "Chat with Pip",
                      tool: "Toolkit",
                      note: "Private journal",
                      profile: "Account",
                      updates: "Updates",
                      assign: "Challenge design",
                      saved: "Saved",
                      assigned: "Plan assigned",
                    } as any
                  )[modal]
                }
              </b>
              <button aria-label="Close" onClick={() => open()}>
                <X size={21} />
              </button>
            </div>
            {modal === "profile" && (
              <>
                <h2>{name}</h2>
                <p>
                  {data.role}{" "}
                  {demo
                    ? "· This demo has two views. Use fictional examples only."
                    : ""}
                </p>
                <button
                  className="primary"
                  onClick={() =>
                    data.browserDemo
                      ? visit(0)
                      : api("logout", {}, () => visit(0))
                  }
                >
                  <LogOut size={17} />
                  {data.browserDemo
                    ? "Return to dashboard"
                    : demo
                      ? "Leave demo and sign in"
                      : "Sign out"}
                </button>
              </>
            )}
            {modal === "updates" && (
              <>
                <h2>
                  {waiting
                    ? "No plan assigned yet"
                    : coach
                      ? "Plan status"
                      : done
                        ? "Results available"
                        : step
                          ? "Your next round is ready"
                          : "Your challenge is ready"}
                </h2>
                <p>
                  {waiting
                    ? "Refresh to check for new challenges."
                    : id
                      ? cases[active][0] + " · " + step + "/2 rounds complete"
                      : "No learners connected"}
                </p>
                <button
                  className="primary"
                  onClick={() => api("load", {}, () => visit(0))}
                >
                  Refresh dashboard
                </button>
              </>
            )}
            {modal === "assign" && (
              <>
                <h2>Design a challenge</h2>
                <label>
                  Scenario pair
                  <select value={c} onChange={(e) => select(+e.target.value)}>
                    {cases.map((v, i) => (
                      <option value={i} key={i}>
                        {v[0]} → {cases[i ^ 1][0]}
                      </option>
                    ))}
                  </select>
                </label>
                <p>{cases[c][1]}</p>
                <label>
                  Focus skill · 50% of score
                  <select
                    value={focus}
                    onChange={(e) => change(+e.target.value)}
                  >
                    {skills.map((s, i) => (
                      <option value={i} key={i}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Approved prompt after round one
                  <select value={cue} onChange={(e) => hint(+e.target.value)}>
                    {prompts[focus].map((s, i) => (
                      <option value={i} key={i}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <p>
                  The second round has no hints.{" "}
                  {nextSkill >= 0
                    ? "Suggested focus based on the last missed choice: " +
                      skills[nextSkill] +
                      "."
                    : ""}
                </p>
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() =>
                    api("assign", { c, focus, cue }, () => open("assigned"))
                  }
                >
                  Assign challenge
                  <ArrowRight size={18} />
                </button>
              </>
            )}
            {modal === "assigned" && (
              <>
                <h2>{cases[plan.c][0]}</h2>
                <p>
                  The learner can now start this challenge. Their first attempt
                  will appear under Reasoning evidence.
                </p>
                <button className="primary" onClick={() => open()}>
                  Done
                </button>
              </>
            )}
            {modal === "attempt" && (
              <>
                <h2>{cases[active][0]}</h2>
                <p>{cases[active][1]}</p>
                {idx < 3 ? (
                  <>
                    <small>Decision {idx + 1} of 3</small>
                    <h3>{questions[idx]}</h3>
                    {[0, 1].map((j) => {
                      const x = j ^ order(active, idx);
                      return (
                        <button
                          className="option"
                          key={idx + "-" + j}
                          onClick={() => pick([...answers, x])}
                        >
                          {cases[active][2 + idx * 2 + x]}
                          <ChevronRight />
                        </button>
                      );
                    })}
                  </>
                ) : (
                  <>
                    <h3>What led you to this decision?</h3>
                    <p>{cases[active][6 + answers[2]]}</p>
                    <textarea
                      autoFocus
                      placeholder="I chose this because…"
                      maxLength={1800}
                      value={reason}
                      onChange={(e) => write(e.target.value)}
                    />
                    <small>
                      Your coach sees your choices and explanation. Write at
                      least 12 characters.
                    </small>
                    <button
                      className="primary"
                      disabled={busy || reason.trim().length < 12}
                      onClick={() =>
                        api(
                          "attempt",
                          { plan: plan.id, step, answers, reason },
                          () => {
                            pick([]);
                            write("");
                            open(step ? "results" : "cue");
                          },
                        )
                      }
                    >
                      Submit reasoning
                      <ArrowRight size={18} />
                    </button>
                  </>
                )}
                {idx > 0 && (
                  <button
                    className="link"
                    onClick={() => pick(answers.slice(0, -1))}
                  >
                    Back one decision
                  </button>
                )}
              </>
            )}
            {modal === "cue" && (
              <>
                <h2>{prompts[plan.focus][plan.cue]}</h2>
                <blockquote>{pair[0]?.reason}</blockquote>
                <p>
                  Pause and revisit your explanation. Next you’ll try a
                  different situation without prompts. Both scores will appear
                  afterward.
                </p>
                <button className="primary" onClick={() => open("attempt")}>
                  Start independent round
                  <ArrowRight size={18} />
                </button>
              </>
            )}
            {modal === "results" && (
              <>
                <h2>
                  {pair[0]?.score} → {pair[1]?.score} points
                </h2>
                <p>
                  First attempt → independent round. One pair is an early
                  signal. Repeat with fresh scenarios to see whether the skill
                  sticks.
                </p>
                <button
                  className="primary"
                  onClick={() =>
                    startGame(nextSkill >= 0 ? nextSkill : plan.focus)
                  }
                >
                  Practice{" "}
                  {skills[
                    nextSkill >= 0 ? nextSkill : plan.focus
                  ].toLowerCase()}
                </button>
                {pair.map(evidence)}
              </>
            )}
            {modal === "game" && q && (
              <>
                <h2>{games[game]}</h2>
                <small>
                  Card {idx + 1} of 3 · Your coach sees the round score.
                </small>
                <h3>{q[0]}</h3>
                {[0, 1].map((j) => {
                  const x = j ^ order(game, idx);
                  return (
                    <button
                      className="option"
                      key={idx + "-" + j}
                      disabled={busy}
                      onClick={() => {
                        const a = [...answers, x];
                        if (idx === 2)
                          api("game", { game, answers: a }, () => open("won"));
                        else pick(a);
                      }}
                    >
                      {q[1 + x]}
                      <ChevronRight />
                    </button>
                  );
                })}
              </>
            )}
            {modal === "won" && (
              <>
                <h2>{gamesPlayed.at(-1).score}/3 correct</h2>
                {rounds[game]
                  .slice(
                    ((gamesPlayed.filter((g: any) => g.game === game).length -
                      1) %
                      2) *
                      3,
                  )
                  .slice(0, 3)
                  .map((r, i) => (
                    <article key={i}>
                      <p>{r[0]}</p>
                      <b
                        className={
                          gamesPlayed.at(-1).answers[i] ? "miss" : "hit"
                        }
                      >
                        {gamesPlayed.at(-1).answers[i]
                          ? "Review · "
                          : "Correct · "}
                        {r[1]}
                      </b>
                    </article>
                  ))}
                <button className="primary" onClick={() => startGame(game)}>
                  Play another round
                </button>
                <button className="link" onClick={() => visit(5)}>
                  See progress
                </button>
              </>
            )}
            {modal === "chat" && (
              <>
                <div className="pip-stage">{mascot}</div>
                <small className="pip-disclosure">
                  {data.gemini
                    ? "AI enabled · Messages may be sent to Gemini"
                    : "Guided mode · Uses built-in prompts"}{" "}
                  · Hidden from coach
                </small>
                <div className="thread stack" role="log" aria-live="polite">
                  <p>
                    Hi {name.split(" ")[0]}! I’m Pip. What’s on your mind today?
                  </p>
                  {chat.map((a: any) => (
                    <div key={a.id} className="stack">
                      <blockquote>{a.message}</blockquote>
                      <p>{a.reply}</p>
                      {Number.isInteger(a.action) && (
                        <button
                          className="option"
                          onClick={() => action(a.action, a.target)}
                        >
                          {[...tools, "Journal", games[a.target]][a.action]}
                          <ArrowRight />
                        </button>
                      )}
                      {a.task && (
                        <button
                          className="link"
                          onClick={() => {
                            open("note");
                            setTask(a.task);
                          }}
                        >
                          Write about this privately <ArrowRight />
                        </button>
                      )}
                      <small>{a.ai ? "Gemini" : "Guided prompt"}</small>
                    </div>
                  ))}
                  {pending && (
                    <>
                      <blockquote>{pending}</blockquote>
                      <small>Pip is thinking…</small>
                    </>
                  )}
                  <div ref={bottom} />
                </div>
                {input}
              </>
            )}
            {modal === "note" && (
              <form
                className="stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  api(
                    "journal",
                    {
                      note:
                        (task ? task + "\n\n" : "") +
                        new FormData(e.currentTarget).get("note"),
                    },
                    () => {
                      write("");
                      open("saved");
                    },
                  );
                }}
              >
                <h2>Quick reflection</h2>
                <p>{task || "What changed your mind today?"}</p>
                <textarea name="note" autoFocus required maxLength={1400} />
                <button className="primary" disabled={busy}>
                  Save privately
                </button>
              </form>
            )}
            {modal === "tool" && (
              <>
                <h2>{tools[tool]}</h2>
                {tool === 4 ? (
                  <>
                    <div
                      className={"orb " + (running && seconds ? "pulse" : "")}
                    >
                      {seconds
                        ? running
                          ? seconds % 10 === 0 || seconds % 10 > 6
                            ? "Breathe in"
                            : "Breathe out"
                          : "Ready?"
                        : "Complete"}
                    </div>
                    <p>
                      {seconds}s left · Breathe comfortably. Stop if you feel
                      uncomfortable.
                    </p>
                    {seconds ? (
                      <button
                        className="primary"
                        onClick={() => start(!running)}
                      >
                        {running ? "Pause" : "Start"}
                      </button>
                    ) : (
                      <button
                        disabled={busy}
                        className="primary"
                        onClick={() =>
                          api(
                            "journal",
                            {
                              note: "Completed one minute of breathing.",
                              tool,
                            },
                            () => open("saved"),
                          )
                        }
                      >
                        {busy ? "Saving…" : "Retry saving"}
                      </button>
                    )}
                  </>
                ) : (
                  <form
                    className="stack"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const values = Array.from(
                        new FormData(e.currentTarget).values(),
                      );
                      if (
                        (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
                          "value",
                        ) === "reflect"
                      ) {
                        api("reflect", { tool, values }, () => open("saved"));
                        return;
                      }
                      api(
                        "journal",
                        {
                          tool,
                          note: hints[tool]
                            .map((h, i) => h + "\n" + values[i])
                            .join("\n\n"),
                        },
                        () => open("saved"),
                      );
                    }}
                  >
                    {hints[tool].map((h, i) => (
                      <label key={h}>
                        {h}
                        <textarea
                          required
                          name={"q" + i}
                          rows={2}
                          maxLength={500}
                        />
                      </label>
                    ))}
                    {data.gemini && (
                      <>
                        <small>
                          Get feedback sends these three answers to Gemini and
                          saves your result in your journal.
                        </small>
                        <button
                          value="reflect"
                          className="primary"
                          disabled={busy}
                        >
                          {busy ? "Working…" : "Get feedback from Pip"}
                        </button>
                      </>
                    )}
                    <button disabled={busy} className="primary">
                      Save privately
                    </button>
                  </form>
                )}
              </>
            )}
            {modal === "saved" && (
              <>
                <h2>Saved to your journal</h2>
                {notes.at(-1)?.feedback && (
                  <article>
                    <strong>Pip · Gemini</strong>
                    <p className="whitespace-pre-wrap">
                      {notes.at(-1).feedback}
                    </p>
                  </article>
                )}
                <button className="primary" onClick={() => visit(4)}>
                  View journal
                </button>
              </>
            )}
            {error && <p role="alert">{error}</p>}
          </section>
        </div>
      )}
    </div>
  );
}
