import type { SlaState } from "../api/types";
export const slaLabel = (s: SlaState) =>
  s === "overdue" ? "Overdue" : s === "due_soon" ? "Due soon" : "On track";
export const slaClass = (s: SlaState) =>
  s === "overdue" ? "sla-overdue" : s === "due_soon" ? "sla-duesoon" : "sla-ontrack";
