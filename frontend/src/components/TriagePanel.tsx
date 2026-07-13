import { useState, useEffect } from "react";
import type { CveDetail, Status } from "../api/types";

interface Props {
  detail: CveDetail;
  onAction: (body: { status?: Status; false_positive_reason?: string }) => void;
  error: string | null;
}
export function TriagePanel({ detail, onAction, error }: Props) {
  const [fp, setFp] = useState(false);
  const [reason, setReason] = useState("");
  useEffect(() => { setFp(false); setReason(""); }, [detail.status]);
  return (
    <div className="triage-panel">
      <div>Status: <strong>{detail.status}</strong></div>
      {error && <div className="error">{error}</div>}
      <div className="actions">
        {detail.next_states.map((s) =>
          s === "False Positive" ? (
            <button key={s} onClick={() => setFp(true)}>False Positive</button>
          ) : (
            <button key={s} onClick={() => onAction({ status: s })}>{s}</button>
          )
        )}
      </div>
      {fp && (
        <div className="fp-form">
          <textarea placeholder="Reason (required)" value={reason}
                    onChange={(e) => setReason(e.target.value)} />
          <button disabled={!reason.trim()}
                  onClick={() => onAction({ status: "False Positive", false_positive_reason: reason.trim() })}>
            Confirm False Positive
          </button>
          <button onClick={() => { setFp(false); setReason(""); }}>Cancel</button>
        </div>
      )}
    </div>
  );
}
