import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCve, updateTriage, ApiError } from "../api/client";
import type { Status } from "../api/types";
import { Badge } from "./Badge";
import { TriagePanel } from "./TriagePanel";

export function CveDetail({ id, onClose }: { readonly id: string; readonly onClose: () => void }) {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["cve", id], queryFn: () => getCve(id) });
  const mut = useMutation({
    mutationFn: (body: { status?: Status; owner?: string; notes?: string; false_positive_reason?: string }) => updateTriage(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cve", id] });
      qc.invalidateQueries({ queryKey: ["cves"] });
      qc.invalidateQueries({ queryKey: ["summary"] });
    },
  });

  const [owner, setOwner] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (data) {
      setOwner(data.owner ?? "");
      setNotes(data.notes ?? "");
    }
  }, [data?.id]);

  if (isLoading) return <aside className="drawer">Loading…</aside>;
  if (error || !data) return <aside className="drawer">Failed to load. <button onClick={onClose}>Close</button></aside>;
  const mutErr = mut.error instanceof ApiError ? mut.error.message : null;
  return (
    <aside className="drawer">
      <button onClick={onClose}>Close</button>
      <h2>{data.id}</h2>
      <p>{data.description}</p>
      <div>Severity: {data.severity} · CVSS {data.cvss_score}</div>
      <div>Published: {data.published_date} · SLA due: {data.sla_due_date} <Badge kind="sla" value={data.sla_state} /></div>
      <div>Affected: {data.affected_products.join(", ")}</div>
      <ul>{data.references.map((r) => <li key={r}><a href={r} target="_blank" rel="noreferrer">{r}</a></li>)}</ul>
      <div>
        <label>{"Owner: "}<input value={owner} onChange={(e) => setOwner(e.target.value)} /></label>
        <label>{"Notes: "}<textarea value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
        <button onClick={() => mut.mutate({ owner, notes })}>Save owner &amp; notes</button>
      </div>
      <TriagePanel detail={data} onAction={(b) => mut.mutate(b)} error={mutErr} />
    </aside>
  );
}
