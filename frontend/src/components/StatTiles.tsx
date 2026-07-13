import type { Summary } from "../api/types";

export function StatTiles({ summary }: { summary: Summary }) {
  const tiles = [
    ["Total", summary.total], ["Overdue", summary.overdue],
    ["Due soon", summary.due_soon], ["Awaiting triage", summary.awaiting_triage],
    ["Critical", summary.by_severity.Critical ?? 0],
  ] as const;
  return (
    <div className="stat-tiles">
      {tiles.map(([label, n]) => (
        <div className="tile" key={label}><div className="tile-n">{n}</div><div>{label}</div></div>
      ))}
    </div>
  );
}
