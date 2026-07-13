import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { listCves, getSummary } from "./api/client";
import { StatTiles } from "./components/StatTiles";
import { FilterBar, type Filters } from "./components/FilterBar";
import { CveTable } from "./components/CveTable";
import { CveDetail } from "./components/CveDetail";
import "./App.css";

export default function App() {
  const [filters, setFilters] = useState<Filters>({ search: "", severity: "", status: "", overdue: false });
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("id");
  const [selected, setSelected] = useState<string | null>(null);

  const params: Record<string, string> = { page: String(page), page_size: "25", sort };
  if (filters.search) params.search = filters.search;
  if (filters.severity) params.severity = filters.severity;
  if (filters.status) params.status = filters.status;
  if (filters.overdue) params.overdue = "true";

  const summary = useQuery({ queryKey: ["summary"], queryFn: getSummary });
  const list = useQuery({ queryKey: ["cves", params], queryFn: () => listCves(params) });

  return (
    <div className="app">
      <h1>CVE Management</h1>
      {summary.data && <StatTiles summary={summary.data} />}
      <FilterBar value={filters} onChange={(f) => { setFilters(f); setPage(1); }} />
      {list.isLoading && <p>Loading…</p>}
      {list.error && <p className="error">Failed to load CVEs.</p>}
      {list.data && (
        <CveTable rows={list.data.items} onSelect={setSelected}
                  sort={sort} onSort={setSort}
                  page={page} total={list.data.total} pageSize={25} onPage={setPage} />
      )}
      {selected && <CveDetail id={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
