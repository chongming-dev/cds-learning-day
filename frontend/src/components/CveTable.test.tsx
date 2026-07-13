import { render, screen } from "@testing-library/react";
import { CveTable } from "./CveTable";
import type { CveRow } from "../api/types";

const rows: CveRow[] = [{
  id: "CVE-2024-1000", description: "x", cvss_score: 9.1, severity: "Critical",
  published_date: "2024-01-01", sla_due_date: "2024-03-01", sla_state: "overdue",
  status: "New", owner: null,
}];

it("renders a row with severity and overdue cue", () => {
  render(<CveTable rows={rows} onSelect={() => {}} sort="id" onSort={() => {}}
                   page={1} total={1} pageSize={25} onPage={() => {}} />);
  expect(screen.getByText("CVE-2024-1000")).toBeInTheDocument();
  expect(screen.getByText("Critical")).toBeInTheDocument();
  expect(screen.getByText("Overdue")).toBeInTheDocument();
});
