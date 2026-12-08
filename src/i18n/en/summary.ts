/** The summary of a finished workout. */
export const summary = {
  notFound: "Workout not found.",
  wellDone: "Nice work 🏆",
  duration: "duration",
  sets: (n: number) => (n === 1 ? "set" : "sets"),
  reps: "reps",
  volume: (unit: string) => `volume (${unit})`,
  newRecords: (n: number) => (n === 1 ? "1 new weight PR" : `${n} new weight PRs`),
  details: "Details",
  /** Badge after the name of an exercise with a new weight record. */
  prBadge: " · PR",
  /** A logged set: "10 reps × 40 kg", "45 s". */
  setLine: (timed: boolean, amount: number, weight: number | undefined, unit: string) =>
    `${timed ? `${amount} s` : `${amount} reps`}${weight === undefined || weight === 0 ? "" : ` × ${weight} ${unit}`}`,
  done: "Done",
  deleteWorkout: "Delete this workout",
  deleteTitle: "Delete workout?",
  deleteMessage: "This can't be undone.",
}
