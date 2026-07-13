import type { Severity, SlaState } from "../api/types";
import { slaLabel, slaClass } from "../lib/sla";

export function Badge({ kind, value }: { kind: "severity" | "sla"; value: Severity | SlaState }) {
  if (kind === "sla") {
    const s = value as SlaState;
    return <span className={`badge ${slaClass(s)}`}>{slaLabel(s)}</span>;
  }
  return <span className={`badge sev-${(value as string).toLowerCase()}`}>{value}</span>;
}
