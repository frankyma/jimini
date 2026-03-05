import encountersJson from "../../encounters.json";

export type EncounterAssessment = {
  name: string;
  score: number;
};

export type Encounter = {
  id: string;
  patientId: string;
  patientInitials: string;
  encounterDate: string;
  encounterType:
    | "therapy_session"
    | "intake_assessment"
    | "medication_review"
    | "follow_up"
    | "group_therapy"
    | "crisis_check_in";
  duration: number;
  status: "completed" | "scheduled" | "cancelled" | "in_progress";
  notes: string;
  assessments?: EncounterAssessment[];
};

export type EncountersResponse = {
  encounters: Encounter[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    hasMore: boolean;
  };
};

const allEncounters: Encounter[] =
  (encountersJson as { encounters?: Encounter[] }).encounters ??
  (encountersJson as unknown as Encounter[]);

/**
 * Mock implementation of GET /api/encounters
 * Adds a ~500ms artificial delay and simple pagination.
 *
 * Intended to be used as an SWR fetcher, e.g.:
 *   const { data } = useSWR('/api/encounters', () => mockGetEncounters())
 */
export async function mockGetEncounters(
  page = 1,
  pageSize = 20
): Promise<EncountersResponse> {
  // Artificial network latency
  await new Promise((resolve) => setTimeout(resolve, 500));

  if (Math.random() < 1 / 3) {
    throw new Error("Failed to load encounters. Please try again.");
  }

  const total = allEncounters.length;
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const encounters = allEncounters.slice(start, end);

  return {
    encounters,
    pagination: {
      page,
      pageSize,
      total,
      hasMore: end < total,
    },
  };
}

/**
 * Mock implementation of GET /api/encounters/:id
 * Returns a single encounter by id. Adds ~500ms artificial delay.
 * Throws if the encounter is not found.
 */
export async function mockGetEncounterById(id: string): Promise<Encounter> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  if (Math.random() < 1 / 3) {
    throw new Error("Failed to load encounter. Please try again.");
  }

  const encounter = allEncounters.find((e) => e.id === id);
  if (!encounter) {
    throw new Error("Encounter not found.");
  }

  return encounter;
}
