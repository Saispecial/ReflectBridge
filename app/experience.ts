import { games } from "./games";
import { cases, tools } from "./content";

type Completion = {
  id: string;
  time: number;
  type: string;
  title?: string;
  step?: number;
  tool?: number;
  game?: number;
  c?: number;
};
export const awards = {
  "Daily challenge": 15,
  "Challenge round": 25,
  "Practice game": 10,
  "Tool exercise": 10,
  "Journal entry": 5,
};
export function experience(events: Completion[]) {
  const tasks = events
    .flatMap((event) => {
      const { type, game, c, tool, step, id, time } = event;
      let category: keyof typeof awards;
      let title: string;
      let used = "";
      if (type === "daily") {
        category = "Daily challenge";
        title = event.title || category;
      } else if (type === "attempt") {
        category = "Challenge round";
        title = cases[c][0] + (step ? " · Independent" : " · First attempt");
      } else if (type === "game") {
        category = "Practice game";
        title = games[game];
      } else if (type === "journal" && tools[tool]) {
        category = "Tool exercise";
        used = tools[tool];
        title = [
          "Test an assumption",
          "Map what you can control",
          "Reframe a thought",
          "Explore a relationship change",
          "One minute of breathing",
        ][tool];
      } else if (type === "journal") {
        category = "Journal entry";
        title = "Quick reflection";
      } else return [];
      return [{ id, time, title, used, category, xp: awards[category] }];
    })
    .reverse();
  const total = tasks.reduce((sum, t) => sum + t.xp, 0);
  return { tasks, total, level: 1 + Math.floor(total / 100) };
}
