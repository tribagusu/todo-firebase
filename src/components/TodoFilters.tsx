"use client";

type Filter = "all" | "active" | "completed";

export function TodoFilters({
  value,
  onChange,
  remaining,
  onClearCompleted,
}: {
  value: Filter;
  onChange: (f: Filter) => void;
  remaining: number;
  onClearCompleted: () => void;
}) {
  return (
    <div className="footer">
      <div className="muted">{remaining} left</div>
      <div className="row" role="radiogroup" aria-label="Filter todos">
        <button
          className="btn secondary"
          aria-pressed={value === "all"}
          onClick={() => onChange("all")}
        >
          All
        </button>
        <button
          className="btn secondary"
          aria-pressed={value === "active"}
          onClick={() => onChange("active")}
        >
          Active
        </button>
        <button
          className="btn secondary"
          aria-pressed={value === "completed"}
          onClick={() => onChange("completed")}
        >
          Completed
        </button>
      </div>
      <button className="btn danger" onClick={onClearCompleted}>
        Clear completed
      </button>
    </div>
  );
}
