/** Indexed by JS weekday (0 = Sunday) or month (0 = January). */
export const dates = {
  dayNames: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  dayShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  dayLetter: ["S", "M", "T", "W", "T", "F", "S"],
  monthsShort: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  monthsLong: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  /** "Tuesday, December 8" */
  long: (day: string, date: number, month: string) => `${day}, ${month} ${date}`,
  /** "Tue Dec 8" */
  short: (day: string, date: number, month: string) => `${day} ${month} ${date}`,
  /** "December 2026" (history section titles) */
  monthYear: (month: string, year: number) => `${month} ${year}`,
  /** "1h 02" */
  hoursMinutes: (h: number, mm: string) => `${h}h ${mm}`,
  numberLocale: "en-US",
}
