import { render, screen, fireEvent } from "@testing-library/react";
import { FilterBar, type Filters } from "./FilterBar";

it("emits the full Filters object on search change", () => {
  let got: Filters | null = null;
  render(<FilterBar value={{ search: "", severity: "", status: "", overdue: false }}
                    onChange={(f) => (got = f)} />);
  fireEvent.change(screen.getByPlaceholderText(/search/i), { target: { value: "log4j" } });
  expect(got).toEqual({ search: "log4j", severity: "", status: "", overdue: false });
});
