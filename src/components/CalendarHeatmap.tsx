import { addDays, formatKey, weekdayIndex } from "@/lib/dates";

interface CalendarHeatmapProps {
  /** Checked day keys. */
  dates: string[];
  today: string;
  weeks?: number;
}

const DAY_LABELS = ["Mon", "", "Wed", "", "Fri", "", "Sun"];

/** GitHub-style contribution grid for one habit, most recent week on the right. */
export default function CalendarHeatmap({ dates, today, weeks = 16 }: CalendarHeatmapProps) {
  const checked = new Set(dates);

  // End the grid on today's column; start weeks*7 days earlier aligned to Monday.
  const todayDow = weekdayIndex(today); // Mon=0
  const gridEnd = addDays(today, 6 - todayDow); // end of current week (Sunday)
  const totalDays = weeks * 7;
  const gridStart = addDays(gridEnd, -(totalDays - 1));

  const columns: { key: string; state: "done" | "missed" | "future" | "today" }[][] = [];
  for (let w = 0; w < weeks; w++) {
    const col: { key: string; state: "done" | "missed" | "future" | "today" }[] = [];
    for (let d = 0; d < 7; d++) {
      const key = addDays(gridStart, w * 7 + d);
      let state: "done" | "missed" | "future" | "today";
      if (key > today) state = "future";
      else if (key === today) state = checked.has(key) ? "done" : "today";
      else state = checked.has(key) ? "done" : "missed";
      col.push({ key, state });
    }
    columns.push(col);
  }

  const monthLabels = columns.map((col, i) => {
    const first = col[0].key;
    const prev = i > 0 ? columns[i - 1][0].key : null;
    const month = first.slice(5, 7);
    if (!prev || prev.slice(5, 7) !== month) return formatKey(first, { month: "short" });
    return "";
  });

  return (
    <div className="overflow-x-auto">
      <div className="inline-block min-w-fit">
        <div className="mb-1 flex gap-1 pl-9 text-[10px] text-muted">
          {monthLabels.map((label, i) => (
            <span key={i} className="w-3.5 shrink-0">
              {label}
            </span>
          ))}
        </div>
        <div className="flex gap-1">
          <div className="mr-1 flex w-7 flex-col gap-1 text-[10px] leading-none text-muted">
            {DAY_LABELS.map((l, i) => (
              <span key={i} className="flex h-3.5 items-center">
                {l}
              </span>
            ))}
          </div>
          {columns.map((col, w) => (
            <div key={w} className="flex flex-col gap-1">
              {col.map(({ key, state }) => (
                <span
                  key={key}
                  title={`${formatKey(key, { weekday: "short", month: "short", day: "numeric" })}: ${
                    state === "done" ? "done" : state === "future" ? "" : "not done"
                  }`}
                  className={`h-3.5 w-3.5 shrink-0 rounded-[4px] ${
                    state === "done"
                      ? "bg-accent"
                      : state === "today"
                        ? "bg-line ring-1 ring-inset ring-accent"
                        : state === "future"
                          ? "bg-transparent"
                          : "bg-line/70"
                  }`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
