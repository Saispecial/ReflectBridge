import { skills, prompts } from "./content";
import { experience } from "./experience";
export const dayMs = 86400000;
export function dayNumber(time: number) {
  return Math.floor((time + 19800000) / dayMs);
}
export function dayLabel(day: number) {
  return new Date(day * dayMs).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}
export type Option = { focus: number; reason: string; tasks: string[] };
export function weekReport(events: any[], today: number) {
  const { tasks, total, level } = experience(events);
  const recent = events.filter((e) => dayNumber(e.time) >= today - 6);
  const completed = tasks.filter((t) => dayNumber(t.time) >= today - 6);
  const assessments = skills.map((skill, i) => {
    const attempts = recent.filter((e) => e.type === "attempt");
    const games = recent.filter((e) => e.type === "game" && e.game === i);
    const reviews = recent.filter((e) => e.type === "review" && e.focus === i);
    return {
      skill,
      choices: attempts.length,
      correct: attempts.filter((e) => e.answers[i] === 0).length,
      gameCorrect: games.reduce((n, e) => n + e.score, 0),
      gameChoices: games.length * 3,
      reviewed: reviews.length,
      demonstrated: reviews.filter((e) => e.met).length,
    };
  });
  return {
    level,
    total,
    activeDays: new Set(completed.map((t) => dayNumber(t.time))).size,
    earned: completed.reduce((n, t) => n + t.xp, 0),
    count: completed.length,
    assessments,
  };
}
export function templates(
  scenes: string[] = [
    "A deadline slipped. Someone blames the newest hire.",
    "A client sends a one-word reply to a proposal.",
    "Two teammates disagree about the cause of a bug.",
    "A pilot gets three negative reviews.",
    "A friend cancels plans without explaining.",
    "A meeting ends without a decision.",
    "People stop using a feature after an update.",
  ],
): Option[] {
  return skills.map((_, focus) => ({
    focus,
    reason: [
      "Practise separating observations from guesses.",
      "Look for alternative explanations before reacting.",
      "Choose reversible actions and define what to check.",
    ][focus],
    tasks: scenes.map((scene, i) => {
      const questions = [
        [
          ...prompts[0],
          "Which fact would weaken the first explanation?",
          "What information is missing, and how would you get it?",
          "Which claim needs the most checking, and why?",
          "What evidence could support two explanations?",
          "How would you reach a conclusion here?",
        ],
        [
          ...prompts[1],
          "What might each person be trying to protect?",
          "What assumption could make this feel personal?",
          "How would you describe this from two viewpoints?",
          "What could you ask to clarify the other person’s intent?",
          "How would you interpret what happened?",
        ],
        [
          ...prompts[2],
          "What could go wrong with your first choice?",
          "What would you try first and how would you measure it?",
          "Which alternative would you consider and why?",
          "What would make you change your plan?",
          "What would you decide here and why?",
        ],
      ];
      return scene + " " + questions[focus][i];
    }),
  }));
}
export function schedule(events: any[], today: number) {
  const weeks = events.filter((e) => e.type === "week");
  const latest = weeks.at(-1);
  const start = Math.max(today, (latest?.start ?? today - 7) + 7);
  return { weeks, latest, start, queued: start > today + 7 };
}
