import type { Encounter } from "../api/mockEncounters";

/**
 * Safe logger for encounter data. Redacts patientId, patientInitials, and notes.
 */

const REDACTED = "[REDACTED]";

function redactEncounter(obj: Encounter): Encounter {
  return {
    ...obj,
    patientId: REDACTED,
    patientInitials: REDACTED,
    notes: REDACTED,
  };
}

export function logEncounter(encounter: Encounter): void {
  console.log(redactEncounter(encounter));
}
