import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCve, updateTriage, ApiError } from "../api/client";
import type { Status } from "../api/types";
import { TriagePanel } from "./TriagePanel";

export function CveDetail({ id, onClose }: { id: string; onClose: () => void }) {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["cve", id], queryFn: () => getCve(id) });
  const mut = useMutation({
    mutationFn: (body: { status?: Status; false_positive_reason?: string }) => updateTriage(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cve", id] });
      qc.invalidateQueries({ queryKey: ["cves"] });
      qc.invalidateQueries({ queryKey: ["summary"] });
    },
  });
  if (isLoading) return <aside className="drawer">Loading…</aside>;
  if (error || !data) return <aside className="drawer">Failed to load. <button onClick={onClose}>Close</button></aside>;
  const mutErr = mut.error instanceof ApiError ? mut.error.message : null;
  return (
    <aside className="drawer">
      <button onClick={onClose}>Close</button>
      <h2>{data.id}</h2>
      <p>{data.description}</p>
      <div>Severity: {data.severity} · CVSS {data.cvss_score}</div>
      <div>Published: {data.published_date} · SLA due: {data.sla_due_date}</div>
      <div>Affected: {data.affected_products.join(", ")}</div>
      <ul>{data.references.map((r) => <li key={r}><a href={r} target="_blank" rel="noreferrer">{r}</a></li>)}</ul>
      <TriagePanel detail={data} onAction={(b) => mut.mutate(b)} error={mutErr} />
    </aside>
  );
}
