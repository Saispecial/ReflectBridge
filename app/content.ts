export const skills = [
  "Evidence checking",
  "Perspective taking",
  "Decision-making",
];
export const prompts = [
  [
    "Which record could confirm what happened?",
    "What did you observe, and what did you infer?",
  ],
  [
    "What else could explain the same facts?",
    "How might this look from the other side?",
  ],
  [
    "What small step could test your explanation?",
    "Which action would leave room to change course?",
  ],
];
export const cases = [
  [
    "The missed deadline",
    "Your team missed Friday’s release. A teammate thinks the designer started late. You need to decide what to change before the next release.",
    "Compare handoff timestamps with the release plan",
    "Count how often the designer stayed online",
    "A review may have blocked the handoff",
    "The designer probably started late again",
    "Reconstruct the timeline with the team before changing the process",
    "Move all design deadlines up by two days",
  ],
  [
    "The quiet launch",
    "Sign-ups fell just after a redesign. The team wants to undo the new layout.",
    "Compare conversion by traffic source before and after launch",
    "Ask a designer if the layout looks confusing",
    "A campaign ending could have changed who visited",
    "People must dislike the new layout",
    "Test both layouts with similar visitors",
    "Revert the entire design immediately",
  ],
  [
    "A short reply",
    "You shared a proposal. Your lead replied “Fine.” You worry they are disappointed.",
    "Review the specific feedback given on the proposal",
    "Compare their use of emojis with yesterday",
    "They might have been between meetings",
    "They must have lost confidence in me",
    "Ask which part, if any, needs another pass",
    "Rewrite the whole proposal tonight",
  ],
  [
    "The empty room",
    "Only two people came to your workshop. Your co-host says the topic was boring.",
    "Check invite delivery and calendar conflicts",
    "Use the co-host’s enthusiasm as a gauge",
    "The invite may have reached people too late",
    "Nobody wants workshops anymore",
    "Poll invitees about timing and interest separately",
    "Cancel the rest of the series",
  ],
  [
    "The growing queue",
    "Support tickets doubled. A colleague says the new team is slow.",
    "Compare incoming volume and resolution times by category",
    "Look at how busy the team seems",
    "An outage could have increased incoming tickets",
    "The new hires lack motivation",
    "Sample cases and test the suspected bottleneck",
    "Set a stricter quota for everyone",
  ],
  [
    "A change of plans",
    "Your coworker moved a shared project meeting without asking. You feel excluded.",
    "Check the updated invite and schedule constraints",
    "Count the times they smiled at you today",
    "Another participant may have a conflict",
    "They want to make decisions without me",
    "Ask about the change and offer workable times",
    "Stop attending future meetings",
  ],
];
export const questions = [
  "What would you check first?",
  "Which explanation would you consider?",
  "What would you do next?",
];
export const tools = [
  "Assumptions Lab",
  "Control & Influence Map",
  "Reframe",
  "Change Companion",
  "Breathing Exercise",
];
export const hints = [
  [
    "Name an assumption you’re making.",
    "What evidence would change your mind?",
    "How could you get that evidence?",
  ],
  [
    "What’s outside your control?",
    "What can you influence indirectly?",
    "What action is yours to take today?",
  ],
  [
    "What thought is troubling you?",
    "What feeling comes with that thought?",
    "Rewrite the thought with room for uncertainty.",
  ],
  [
    "What changed in this relationship?",
    "What might the other person be navigating?",
    "What is one considerate next step?",
  ],
];
export function order(c: number, i: number) {
  return [
    [1, 0, 1],
    [0, 1, 0],
    [0, 0, 1],
    [1, 1, 0],
    [1, 0, 0],
    [0, 1, 1],
  ][c][i];
}
export function score(a: number[], focus: number) {
  return a.reduce((n, x, i) => n + (x === 0 ? (i === focus ? 50 : 25) : 0), 0);
}
