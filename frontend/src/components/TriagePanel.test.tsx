import { render, screen, fireEvent } from "@testing-library/react";
import { TriagePanel } from "./TriagePanel";
import type { CveDetail } from "../api/types";

const base: CveDetail = {
  id: "CVE-2024-1000", description: "x", cvss_score: 5, severity: "Medium",
  published_date: "2024-01-01", sla_due_date: "2024-04-01", sla_state: "on_track",
  status: "Triaging", owner: null, affected_products: [], references: [],
  notes: null, false_positive_reason: null, next_states: ["Confirmed", "False Positive"],
};

it("shows only legal next-state actions", () => {
  render(<TriagePanel detail={base} onAction={() => {}} error={null} />);
  expect(screen.getByRole("button", { name: "Confirmed" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Resolved" })).toBeNull();
});

it("requires a reason before submitting False Positive", () => {
  let called = false;
  render(<TriagePanel detail={base} onAction={() => (called = true)} error={null} />);
  fireEvent.click(screen.getByRole("button", { name: "False Positive" }));
  const submit = screen.getByRole("button", { name: /confirm false positive/i });
  expect(submit).toBeDisabled();
  fireEvent.change(screen.getByPlaceholderText(/reason/i), { target: { value: "not exploitable" } });
  fireEvent.click(submit);
  expect(called).toBe(true);
});

it("cancel dismisses the false positive form", () => {
  render(<TriagePanel detail={base} onAction={() => {}} error={null} />);
  fireEvent.click(screen.getByRole("button", { name: "False Positive" }));
  expect(screen.getByPlaceholderText(/reason/i)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /cancel/i }));
  expect(screen.queryByPlaceholderText(/reason/i)).toBeNull();
});
