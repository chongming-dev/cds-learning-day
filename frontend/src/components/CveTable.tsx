import type { CveRow } from "../api/types";
import { Badge } from "./Badge";

interface Props {
  readonly rows: CveRow[]; readonly onSelect: (id: string) => void;
  readonly sort: string; readonly onSort: (col: string) => void;
  readonly page: number; readonly total: number; readonly pageSize: number; readonly onPage: (p: number) => void;
}

const SORTABLE = new Set(["id", "cvss_score", "sla_due_date", "published_date"]);

export function CveTable({ rows, onSelect, sort, onSort, page, total, pageSize, onPage }: Props) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div>
      <table className="cve-table">
        <thead><tr>
          {["id", "severity", "cvss_score", "status", "owner", "sla_due_date", "published_date"].map((c) => {
            const sortable = SORTABLE.has(c);
            return (
              <th
                key={c}
                onClick={sortable ? () => onSort(c) : undefined}
                aria-sort={sortable && c === sort ? "ascending" : undefined}
                style={sortable ? { cursor: "pointer" } : undefined}
              >
                {c}{sortable && c === sort ? " ▲" : ""}
              </th>
            );
          })}
        </tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} onClick={() => onSelect(r.id)}>
              <td>{r.id}</td>
              <td><Badge kind="severity" value={r.severity} /></td>
              <td>{r.cvss_score}</td>
              <td>{r.status}</td>
              <td>{r.owner ?? "—"}</td>
              <td>{r.sla_due_date} <Badge kind="sla" value={r.sla_state} /></td>
              <td>{r.published_date}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="pager">
        <button disabled={page <= 1} onClick={() => onPage(page - 1)}>Prev</button>
        <span>Page {page} / {pages}</span>
        <button disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}
