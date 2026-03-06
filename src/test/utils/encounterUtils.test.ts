import { describe, expect, it } from "vitest";
import {
  formatEncounterType,
  statusChipColor,
} from "../../utils/encounterUtils";

describe("formatEncounterType", () => {
  it("replaces underscores with spaces", () => {
    expect(formatEncounterType("therapy_session")).toBe("therapy session");
    expect(formatEncounterType("intake_assessment")).toBe("intake assessment");
  });

  it("handles multiple underscores", () => {
    expect(formatEncounterType("a_b_c")).toBe("a b c");
  });

  it("returns string unchanged when no underscores", () => {
    expect(formatEncounterType("completed")).toBe("completed");
  });
});

describe("statusChipColor", () => {
  it("returns success for completed", () => {
    expect(statusChipColor("completed")).toBe("success");
  });

  it("returns info for scheduled", () => {
    expect(statusChipColor("scheduled")).toBe("info");
  });

  it("returns error for cancelled", () => {
    expect(statusChipColor("cancelled")).toBe("error");
  });

  it("returns warning for in_progress", () => {
    expect(statusChipColor("in_progress")).toBe("warning");
  });

  it("returns default for unknown status", () => {
    expect(statusChipColor("unknown" as "completed")).toBe("default");
  });
});
