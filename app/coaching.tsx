import { experience } from "./experience";
import { useState } from "react";
import {
  CheckCircle2,
  CalendarDays,
  Sparkles,
  Trophy,
  Lock,
} from "lucide-react";
import { skills } from "./content";
import { dayNumber, dayLabel, schedule, Option } from "./weekly";

const criteria = [
  "Distinguishes evidence from assumptions and identifies something to verify.",
  "Considers another plausible explanation or point of view.",
  "Proposes a practical next step and a way to evaluate it.",
];
export function Coaching({
  data,
  api,
  busy,
}: {
  data: any;
  api: (op: string, args?: any) => void;
  busy: boolean;
}) {
  const [working, setWorking] = useState("");
  const { events, today, report, team, id } = data;
  const coach = data.role === "Coach";
  const { weeks, latest, start, queued } = schedule(events, today);
  const draft = events.filter((e) => e.type === "recommendations").at(-1);
  const learner = team.find((t) => t.room === id)?.name;
  const ready = draft?.previous === (latest?.id || "first");
  if (!coach && !latest) return null;
  const responses = events.filter((e) => e.type === "daily");
  const reviews = events.filter((e) => e.type === "review");
  function weekView(week: any) {
    const completed = responses.filter((r) => r.week === week.id);
    const selected = week.tasks.findIndex(
      (_: string, i: number) => week.start + i === today,
    );
    return (
      <section className="panel stack weekplan" key={week.id}>
        <div className="mini">
          <CalendarDays size={17} />
          {week.start > today
            ? "Upcoming"
            : selected < 0
              ? "Past week"
              : "This week"}{" "}
          · {dayLabel(week.start)} – {dayLabel(week.start + 6)}
        </div>
        <div className="heading">
          <h2>{skills[week.focus]}</h2>
          <strong>{completed.length}/7 done</strong>
        </div>
        <p>
          {coach
            ? "Review each submitted explanation against this criterion."
            : "Your coach chose this skill for the week."}{" "}
          {criteria[week.focus]}
        </p>
        {week.tasks.map((task: string, i: number) => {
          const submission = completed.find((d) => d.day === i);
          const review =
            submission && reviews.find((r) => r.submission === submission.id);
          const locked = week.start + i > today;
          const current = selected === i;
          const state = submission
            ? review
              ? review.met
                ? "Demonstrated"
                : "Practise again"
              : coach
                ? "Review"
                : "Submitted"
            : locked
              ? "Scheduled"
              : current
                ? "Today"
                : "Open";
          return (
            <details
              key={i}
              open={current || undefined}
              className={current ? "today-task" : ""}
            >
              <summary>
                <span>
                  {dayLabel(week.start + i)} · Day {i + 1}
                </span>
                <small>
                  {submission ? (
                    <CheckCircle2 size={15} />
                  ) : locked ? (
                    <Lock size={13} />
                  ) : null}
                  {state}
                </small>
              </summary>
              {locked && !coach ? (
                <p>Opens at midnight in India.</p>
              ) : (
                <p>{task}</p>
              )}
              {submission && <blockquote>{submission.reason}</blockquote>}
              {coach && submission && !review && (
                <div className="review-buttons">
                  {[true, false].map((met) => (
                    <button
                      disabled={busy}
                      className="link"
                      key={String(met)}
                      onClick={() =>
                        api("review", { submission: submission.id, met })
                      }
                    >
                      {met ? "Demonstrated" : "Practise again"}
                    </button>
                  ))}
                </div>
              )}
              {!coach && !locked && !submission && (
                <form
                  className="stack"
                  onSubmit={(e) => {
                    e.preventDefault();
                    api("daily", {
                      week: week.id,
                      day: i,
                      reason: new FormData(e.currentTarget).get("reason"),
                    });
                  }}
                >
                  <textarea
                    name="reason"
                    aria-label="Your reasoning"
                    placeholder="What would you do, and why?"
                    minLength={12}
                    required
                    maxLength={1800}
                  />
                  <small>
                    Your coach can review this response. Write at least 12
                    characters.
                  </small>
                  <button disabled={busy} className="primary">
                    Submit daily challenge · 15 XP
                  </button>
                </form>
              )}
            </details>
          );
        })}
        <small>
          New tasks open at midnight IST. Earlier days stay available.
        </small>
      </section>
    );
  }
  const recent = coach
    ? experience(events).tasks.filter((t) => dayNumber(t.time) >= today - 6)
    : [];
  const past = weeks.filter((w) => w.start + 7 <= today).reverse();
  return (
    <>
      {coach && (
        <section className="panel stack report">
          <div className="heading">
            <h2>{learner}’s progress</h2>
            <span className="level">
              <Trophy size={16} />
              Level {report.level}
              <span>{report.total} XP</span>
            </span>
          </div>
          <small>
            Last seven days · {dayLabel(today - 6)} – {dayLabel(today)} IST
          </small>
          <div className="week-metrics">
            {[
              [report.activeDays + "/7", "Active days"],
              [report.count, "Tasks completed"],
              ["+" + report.earned, "XP earned"],
            ].map(([v, label]) => (
              <div key={label}>
                <strong>{v}</strong>
                <small>{label}</small>
              </div>
            ))}
          </div>
          {report.assessments.map((a) => (
            <div key={a.skill} className="skill-row">
              <b>{a.skill}</b>
              <small>
                {a.choices
                  ? a.correct + "/" + a.choices + " challenge choices correct"
                  : "No challenge choices"}{" "}
                ·{" "}
                {a.gameChoices
                  ? a.gameCorrect +
                    "/" +
                    a.gameChoices +
                    " game choices correct"
                  : "No games"}
                {a.reviewed
                  ? " · " +
                    a.demonstrated +
                    "/" +
                    a.reviewed +
                    " daily responses demonstrated the skill"
                  : ""}
              </small>
            </div>
          ))}
          {recent.length > 0 && (
            <details>
              <summary>
                Completed challenges and games ({recent.length})
              </summary>
              {recent.map((t) => (
                <div key={t.id} className="task-entry">
                  <small>{dayLabel(dayNumber(t.time))}</small>
                  <span>{t.title}</span>
                  <b>+{t.xp} XP</b>
                </div>
              ))}
            </details>
          )}
          <small>
            Totals include private activity. Only challenge responses and game
            scores are shared.
          </small>
        </section>
      )}
      {weeks
        .filter((w) => w.start <= today && w.start + 7 > today)
        .map(weekView)}
      {past.length > 0 && (
        <details className="panel">
          <summary>Previous weeks ({past.length})</summary>
          {past.map(weekView)}
        </details>
      )}
      {weeks.filter((w) => w.start > today).map(weekView)}
      {coach && !queued && (
        <section className="panel stack planner">
          <div className="mini">
            <Sparkles size={16} />
            Plan the next seven days
          </div>
          <h2>Choose {learner}’s focus</h2>
          <p>
            {report.count
              ? "Review three options based on this week’s skill results."
              : "Start with a baseline plan while the learner builds a history."}{" "}
            Your selection schedules one challenge per day from{" "}
            {dayLabel(start)} to {dayLabel(start + 6)}.
          </p>
          {ready && (
            <>
              <small>
                {draft.ai
                  ? "Gemini suggestions"
                  : "Built-in plans · Gemini unavailable"}{" "}
                · Preview the tasks before assigning.
              </small>
              {draft.options.map((option: Option, index: number) => (
                <details className="option-plan" key={draft.id + index}>
                  <summary>{skills[option.focus]}</summary>
                  <p>{option.reason}</p>
                  <ol>
                    {option.tasks.map((task, i) => (
                      <li key={i}>
                        <b>{dayLabel(start + i)}</b> {task}
                      </li>
                    ))}
                  </ol>
                  <button
                    className="primary"
                    disabled={busy}
                    onClick={() =>
                      api("publish", { choice: index, draft: draft.id })
                    }
                  >
                    Assign this week
                  </button>
                </details>
              ))}
            </>
          )}
          <button
            disabled={busy}
            className={ready ? "link" : "primary"}
            onClick={() => {
              setWorking("suggest");
              api("suggest");
            }}
          >
            {busy && working === "suggest"
              ? "Preparing plans…"
              : ready
                ? "Refresh suggestions"
                : data.gemini
                  ? "Get Gemini suggestions"
                  : "Show starter plans"}
          </button>
        </section>
      )}
    </>
  );
}
