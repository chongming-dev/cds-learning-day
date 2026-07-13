import { render, screen, fireEvent } from "@testing-library/react";
import { CveTable } from "./CveTable";
import type { CveRow } from "../api/types";

const rows: CveRow[] = [{
  id: "CVE-2024-1000", description: "x", cvss_score: 9.1, severity: "Critical",
  published_date: "2024-01-01", sla_due_date: "2024-03-01", sla_state: "overdue",
  status: "New", owner: null,
}];

it("renders a row with severity and overdue cue, and fires onSelect on row click", () => {
  let selected = "";
  render(<CveTable rows={rows} onSelect={(id) => (selected = id)} sort="id" onSort={() => {}}
                   page={1} total={1} pageSize={25} onPage={() => {}} />);
  expect(screen.getByText("CVE-2024-1000")).toBeInTheDocument();
  expect(screen.getByText("Critical")).toBeInTheDocument();
  expect(screen.getByText("Overdue")).toBeInTheDocument();
  fireEvent.click(screen.getByText("CVE-2024-1000"));
  expect(selected).toBe("CVE-2024-1000");
});

it("does not call onSort when clicking a non-sortable header", () => {
  let sorted = "";
  render(<CveTable rows={rows} onSelect={() => {}} sort="id" onSort={(c) => (sorted = c)}
                   page={1} total={1} pageSize={25} onPage={() => {}} />);
  fireEvent.click(screen.getByText("owner"));
  expect(sorted).toBe("");
});
