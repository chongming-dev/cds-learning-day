import { render, screen, fireEvent } from "@testing-library/react";
import { FilterBar } from "./FilterBar";

it("emits search changes", () => {
  let got = "";
  render(<FilterBar value={{ search: "", severity: "", status: "", overdue: false }}
                    onChange={(f) => (got = f.search)} />);
  fireEvent.change(screen.getByPlaceholderText(/search/i), { target: { value: "log4j" } });
  expect(got).toBe("log4j");
});
