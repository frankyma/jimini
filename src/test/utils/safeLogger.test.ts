import { afterEach, describe, expect, it, vi } from "vitest";
import { logEncounter } from "../../utils/safeLogger";
import type { Encounter } from "../../api/mockEncounters";

const mockEncounter: Encounter = {
  id: "enc-1",
  patientId: "patient-123",
  patientInitials: "JD",
  encounterDate: "2024-01-15",
  encounterType: "therapy_session",
  duration: 60,
  status: "completed",
  notes: "Sensitive patient notes here",
};

describe("logEncounter", () => {
  let logSpy: ReturnType<typeof vi.spyOn>;

  afterEach(() => {
    logSpy.mockRestore();
  });

  it("redacts patientId, patientInitials, and notes", () => {
    logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    logEncounter(mockEncounter);

    const logged = logSpy.mock.calls[0][0];
    expect(logged.patientId).toBe("[REDACTED]");
    expect(logged.patientInitials).toBe("[REDACTED]");
    expect(logged.notes).toBe("[REDACTED]");
  });

  it("preserves other encounter fields", () => {
    logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    logEncounter(mockEncounter);

    const logged = logSpy.mock.calls[0][0];
    expect(logged.id).toBe("enc-1");
    expect(logged.encounterDate).toBe("2024-01-15");
    expect(logged.encounterType).toBe("therapy_session");
    expect(logged.duration).toBe(60);
    expect(logged.status).toBe("completed");
  });

  it("preserves assessments when present", () => {
    const encounterWithAssessments: Encounter = {
      ...mockEncounter,
      assessments: [{ name: "PHQ-9", score: 5 }],
    };
    logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    logEncounter(encounterWithAssessments);

    const logged = logSpy.mock.calls[0][0];
    expect(logged.assessments).toEqual([{ name: "PHQ-9", score: 5 }]);
  });
});
