interface Last7DotsProps {
  /** Oldest first. */
  days: boolean[];
}

const DAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"];

export default function Last7Dots({ days }: Last7DotsProps) {
  // Label the dots with the actual weekdays ending today.
  const todayIdx = (new Date().getDay() + 6) % 7; // Mon = 0
  return (
    <div className="flex items-end gap-1.5" aria-label="Last 7 days">
      {days.map((done, i) => {
        const dayIdx = (todayIdx - (days.length - 1 - i) + 7 * 2) % 7;
        return (
          <div key={i} className="flex flex-col items-center gap-0.5">
            <span
              className={`h-2.5 w-2.5 rounded-full ${done ? "bg-accent" : "bg-line"} ${i === days.length - 1 ? "ring-2 ring-accent/30" : ""}`}
              title={done ? "Done" : "Missed"}
            />
            <span className="text-[9px] leading-none text-muted">{DAY_LETTERS[dayIdx]}</span>
          </div>
        );
      })}
    </div>
  );
}
