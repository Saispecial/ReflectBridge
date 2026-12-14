import { useState, useEffect } from "react";
import {
  Trophy,
  ChevronDown,
  CalendarDays,
  Clock3,
  CheckCircle2,
} from "lucide-react";
import { experience, awards } from "./experience";
export { experience };
export function ProgressSummary({
  stats,
  stamp,
}: {
  stats: ReturnType<typeof experience>;
  stamp: (time: number) => string;
}) {
  const [expanded, expand] = useState(false);
  const { tasks, total, level } = stats;
  return (
    <>
      <section className="panel stack">
        <div className="heading">
          <h2>Experience</h2>
          <span className="level">
            <Trophy size={17} />
            Level {level}
          </span>
        </div>
        <div className="xp-total">{total.toLocaleString()} XP</div>
        <div>
          <div className="bar">
            <div style={{ width: (total % 100) + "%" }} />
          </div>
          <small>
            {100 - (total % 100)} XP to level {level + 1} · 100 XP per level
          </small>
        </div>
        {Object.entries(awards).map(([label, points]) => {
          const count = tasks.filter((t) => t.category === label).length;
          return (
            <div key={label} className="heading">
              <div>
                {label}
                <small className="block">
                  {count} × {points} XP
                </small>
              </div>
              <b>{count * points} XP</b>
            </div>
          );
        })}
      </section>
      <section className="panel stack">
        <button
          className="heading"
          aria-expanded={expanded}
          onClick={() => expand(!expanded)}
        >
          <h2>Completed tasks ({tasks.length})</h2>
          <ChevronDown className={expanded ? "rotate-180" : ""} />
        </button>
        {expanded && (
          <div className="task-list">
            {tasks.length === 0 && (
              <p>
                Finish a challenge, play a game or save a reflection to earn XP.
              </p>
            )}
            {tasks.map((t) => (
              <div className="task-entry" key={t.id}>
                <CheckCircle2 size={18} />
                <div>
                  <strong>{t.title}</strong>
                  <small className="block">
                    {t.used ? "Tool · " + t.used : t.category}
                  </small>
                  <small>{stamp(t.time)}</small>
                </div>
                <b>+{t.xp} XP</b>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export function SettingsPage({
  name,
  role,
  clock,
  busy,
  save,
}: {
  name: string;
  role: string;
  clock: string;
  busy: boolean;
  save: (values: object, done: () => void) => void;
}) {
  const [now, setNow] = useState(() => new Date());
  const [format, change] = useState(clock);
  const [saved, show] = useState(false);
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <form
      className="panel stack preferences"
      onChange={() => show(false)}
      onSubmit={(e) => {
        e.preventDefault();
        save(
          { name: new FormData(e.currentTarget).get("name"), clock: format },
          () => show(true),
        );
      }}
    >
      <h2>Profile</h2>
      <label>
        Display name
        <input name="name" defaultValue={name} required maxLength={32} />
      </label>
      <small>{role} account</small>
      <h2>Date and time</h2>
      <div className="clock-panel">
        <div>
          <CalendarDays size={19} />
          {now.toLocaleDateString("en-US", { dateStyle: "full" })}
        </div>
        <div>
          <Clock3 size={19} />
          {now.toLocaleTimeString("en-US", {
            hour12: format === "12",
            timeStyle: "medium",
          })}
        </div>
        <small>
          Device time zone · {Intl.DateTimeFormat().resolvedOptions().timeZone}
        </small>
      </div>
      <label>
        Time format
        <select value={format} onChange={(e) => change(e.target.value)}>
          <option value="12">12-hour</option>
          <option value="24">24-hour</option>
        </select>
      </label>
      <button className="primary" disabled={busy}>
        {busy ? "Saving…" : "Save changes"}
      </button>
      {saved && <span role="status">Settings saved</span>}
    </form>
  );
}
