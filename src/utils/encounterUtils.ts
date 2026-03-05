import type { Encounter } from "../api/mockEncounters";

export function formatEncounterType(type: string): string {
  return type.replace(/_/g, " ");
}

export function statusChipColor(
  status: Encounter["status"]
): "success" | "default" | "error" | "warning" | "info" {
  switch (status) {
    case "completed":
      return "success";
    case "scheduled":
      return "info";
    case "cancelled":
      return "error";
    case "in_progress":
      return "warning";
    default:
      return "default";
  }
}
