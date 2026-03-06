// @vitest-environment happy-dom
import { render, screen, fireEvent } from "@testing-library/react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { EncounterDetailModal } from "../../components/EncounterDetailModal";
import type { Encounter } from "../../api/mockEncounters";

const mockEncounter: Encounter = {
  id: "enc_123",
  patientId: "pat_045",
  patientInitials: "J.D.",
  encounterDate: "2024-11-20T14:30:00Z",
  encounterType: "therapy_session",
  duration: 50,
  status: "scheduled",
  notes: "Patient showed improvement in anxiety management.",
  assessments: [{ name: "GAD-7", score: 8 }],
};

const mockUseSWR = vi.fn();
vi.mock("swr", () => ({
  default: (key: string | null, fetcher: () => Promise<Encounter>) => {
    return mockUseSWR(key, fetcher);
  },
}));

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={createTheme()}>{ui}</ThemeProvider>);
}

describe("EncounterDetailModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseSWR.mockReturnValue({
      data: undefined,
      error: undefined,
      isLoading: false,
      mutate: vi.fn(),
    });
  });

  it("does not render when encounterId is empty", () => {
    renderWithTheme(<EncounterDetailModal encounterId="" onClose={() => {}} />);
    expect(screen.queryByRole("presentation")).not.toBeInTheDocument();
  });

  it("shows loading state while fetching", () => {
    mockUseSWR.mockReturnValue({
      data: undefined,
      error: undefined,
      isLoading: true,
      mutate: vi.fn(),
    });
    renderWithTheme(
      <EncounterDetailModal encounterId="enc_123" onClose={() => {}} />
    );
    expect(screen.getByText("Loading encounter…")).toBeInTheDocument();
  });

  it("renders encounter details when loaded", () => {
    mockUseSWR.mockReturnValue({
      data: mockEncounter,
      error: undefined,
      isLoading: false,
      mutate: vi.fn(),
    });
    renderWithTheme(
      <EncounterDetailModal encounterId="enc_123" onClose={() => {}} />
    );
    expect(screen.getByText("J.D.")).toBeInTheDocument();
    expect(screen.getByText("therapy session")).toBeInTheDocument();
    expect(screen.getByText("50 min")).toBeInTheDocument();
    expect(
      screen.getByText("Patient showed improvement in anxiety management.")
    ).toBeInTheDocument();
    expect(screen.getByText("GAD-7")).toBeInTheDocument();
    expect(screen.getByText("Score: 8")).toBeInTheDocument();
  });

  it("shows error message and retry button on fetch failure", () => {
    mockUseSWR.mockReturnValue({
      data: undefined,
      error: new Error("Failed to load encounter. Please try again."),
      isLoading: false,
      mutate: vi.fn(),
    });
    renderWithTheme(
      <EncounterDetailModal encounterId="enc_123" onClose={() => {}} />
    );
    expect(
      screen.getByText("Failed to load encounter. Please try again.")
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("calls onClose when Close button is clicked", () => {
    mockUseSWR.mockReturnValue({
      data: mockEncounter,
      error: undefined,
      isLoading: false,
      mutate: vi.fn(),
    });
    const onClose = vi.fn();
    renderWithTheme(
      <EncounterDetailModal encounterId="enc_123" onClose={onClose} />
    );
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("displays accessible title", () => {
    mockUseSWR.mockReturnValue({
      data: mockEncounter,
      error: undefined,
      isLoading: false,
      mutate: vi.fn(),
    });
    renderWithTheme(
      <EncounterDetailModal encounterId="enc_123" onClose={() => {}} />
    );
    expect(
      screen.getByRole("heading", { name: "Encounter details" })
    ).toBeInTheDocument();
  });
});
