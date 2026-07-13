export interface Filters { search: string; severity: string; status: string; overdue: boolean; }
const SEVS = ["", "Critical", "High", "Medium", "Low"];
const STATUSES = ["", "New", "Triaging", "Confirmed", "False Positive", "In Progress", "Resolved"];

export function FilterBar({ value, onChange }: { value: Filters; onChange: (f: Filters) => void }) {
  const set = (patch: Partial<Filters>) => onChange({ ...value, ...patch });
  return (
    <div className="filter-bar">
      <input placeholder="Search id or description"
             value={value.search} onChange={(e) => set({ search: e.target.value })} />
      <select value={value.severity} onChange={(e) => set({ severity: e.target.value })}>
        {SEVS.map((s) => <option key={s} value={s}>{s || "All severities"}</option>)}
      </select>
      <select value={value.status} onChange={(e) => set({ status: e.target.value })}>
        {STATUSES.map((s) => <option key={s} value={s}>{s || "All statuses"}</option>)}
      </select>
      <label><input type="checkbox" checked={value.overdue}
             onChange={(e) => set({ overdue: e.target.checked })} /> Overdue only</label>
    </div>
  );
}
