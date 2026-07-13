export type Severity = "Critical" | "High" | "Medium" | "Low";
export type Status = "New" | "Triaging" | "Confirmed" | "False Positive" | "In Progress" | "Resolved";
export type SlaState = "overdue" | "due_soon" | "on_track";

export interface CveRow {
  id: string; description: string; cvss_score: number; severity: Severity;
  published_date: string; sla_due_date: string; sla_state: SlaState;
  status: Status; owner: string | null;
}
export interface CveDetail extends CveRow {
  affected_products: string[]; references: string[];
  notes: string | null; false_positive_reason: string | null; next_states: Status[];
}
export interface ListResponse { items: CveRow[]; total: number; page: number; page_size: number; }
export interface Summary {
  total: number; by_severity: Record<string, number>; by_status: Record<string, number>;
  overdue: number; due_soon: number; awaiting_triage: number;
}
