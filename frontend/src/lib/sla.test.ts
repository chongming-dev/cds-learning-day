import { describe, it, expect } from "vitest";
import { slaLabel, slaClass } from "./sla";

describe("sla helpers", () => {
  it("labels states", () => {
    expect(slaLabel("overdue")).toBe("Overdue");
    expect(slaLabel("due_soon")).toBe("Due soon");
    expect(slaLabel("on_track")).toBe("On track");
  });
  it("maps states to css classes", () => {
    expect(slaClass("overdue")).toContain("overdue");
    expect(slaClass("on_track")).toContain("ontrack");
  });
});
