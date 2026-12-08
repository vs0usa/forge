export const history = {
  title: "History",
  /** Under the week-streak number. */
  streak: (weeks: number) => (weeks === 1 ? "week in a row" : "weeks in a row"),
  thisWeek: "this week",
  monthSessions: "sessions this month",
  monthVolume: (unit: string) => `${unit} this month`,
  lastWeeks: (weeks: number) => `Last ${weeks} weeks`,
  sessions: "Sessions",
  emptyTitle: "No sessions yet",
  emptyText: "Finish your first session and it will show up here.",
  sets: (n: number) => (n === 1 ? "1 set" : `${n} sets`),
}
