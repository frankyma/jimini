// @vitest-environment happy-dom
import { render, screen, fireEvent } from "@testing-library/react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { describe, expect, it, vi, beforeEach } from "vitest";
import App from "../../App";
import type { EncountersResponse } from "../../api/mockEncounters";

vi.mock("../../components/EncounterDetailModal", () => ({
  EncounterDetailModal: ({
    encounterId,
    onClose,
  }: {
    encounterId: string;
    onClose: () => void;
  }) => (
    <div data-testid="encounter-detail-modal">
      <span data-testid="modal-encounter-id">{encounterId}</span>
      <button onClick={onClose} type="button">
        Close modal
      </button>
    </div>
  ),
}));

const mockPage1: EncountersResponse = {
  encounters: [
    {
      id: "enc_123",
      patientId: "pat_045",
      patientInitials: "J.D.",
      encounterDate: "2024-11-20T14:30:00Z",
      encounterType: "therapy_session",
      duration: 50,
      status: "scheduled",
      notes: "Notes",
      assessments: [],
    },
    {
      id: "enc_456",
      patientId: "pat_078",
      patientInitials: "A.B.",
      encounterDate: "2024-09-02T09:00:00Z",
      encounterType: "intake_assessment",
      duration: 60,
      status: "completed",
      notes: "Notes",
      assessments: [],
    },
  ],
  pagination: {
    page: 1,
    pageSize: 20,
    total: 2,
    hasMore: false,
  },
};

const mockPage1WithMore: EncountersResponse = {
  ...mockPage1,
  pagination: {
    page: 1,
    pageSize: 20,
    total: 25,
    hasMore: true,
  },
};

const mockUseSWRInfinite = vi.fn();
vi.mock("swr/infinite", () => ({
  default: (
    getKey: (
      pageIndex: number,
      prev: EncountersResponse | null
    ) => string | null,
    fetcher: (key: string) => Promise<EncountersResponse>,
    opts: object
  ) => mockUseSWRInfinite(getKey, fetcher, opts),
}));

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={createTheme()}>{ui}</ThemeProvider>);
}

describe("App", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseSWRInfinite.mockReturnValue({
      data: undefined,
      error: undefined,
      setSize: vi.fn(),
      size: 1,
      isValidating: false,
      mutate: vi.fn(),
    });
  });

  it("shows loading state on initial load", () => {
    mockUseSWRInfinite.mockReturnValue({
      data: undefined,
      error: undefined,
      setSize: vi.fn(),
      size: 1,
      isValidating: false,
      mutate: vi.fn(),
    });
    renderWithTheme(<App />);
    expect(screen.getByText("Loading encounters…")).toBeInTheDocument();
  });

  it("shows error and retry button on initial fetch failure", () => {
    mockUseSWRInfinite.mockReturnValue({
      data: undefined,
      error: new Error("Failed to load encounters. Please try again."),
      setSize: vi.fn(),
      size: 1,
      isValidating: false,
      mutate: vi.fn(),
    });
    renderWithTheme(<App />);
    expect(
      screen.getByText("Failed to load encounters. Please try again.")
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("shows empty state when no encounters", () => {
    mockUseSWRInfinite.mockReturnValue({
      data: [
        {
          encounters: [],
          pagination: { page: 1, pageSize: 20, total: 0, hasMore: false },
        },
      ],
      error: undefined,
      setSize: vi.fn(),
      size: 1,
      isValidating: false,
      mutate: vi.fn(),
    });
    renderWithTheme(<App />);
    expect(screen.getByText("No encounters found.")).toBeInTheDocument();
  });

  it("renders encounters table when data is loaded", () => {
    mockUseSWRInfinite.mockReturnValue({
      data: [mockPage1],
      error: undefined,
      setSize: vi.fn(),
      size: 1,
      isValidating: false,
      mutate: vi.fn(),
    });
    renderWithTheme(<App />);
    expect(
      screen.getByRole("heading", { name: "Patient Encounters" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("table", { name: "Patient encounters" })
    ).toBeInTheDocument();
    expect(screen.getByText("J.D.")).toBeInTheDocument();
    expect(screen.getByText("A.B.")).toBeInTheDocument();
    expect(screen.getByText("therapy session")).toBeInTheDocument();
    expect(screen.getByText("intake assessment")).toBeInTheDocument();
  });

  it("shows Load more button when more pages available", () => {
    mockUseSWRInfinite.mockReturnValue({
      data: [mockPage1WithMore],
      error: undefined,
      setSize: vi.fn(),
      size: 1,
      isValidating: false,
      mutate: vi.fn(),
    });
    renderWithTheme(<App />);
    expect(
      screen.getByRole("button", { name: "Load more" })
    ).toBeInTheDocument();
  });

  it("calls setSize when Load more is clicked", () => {
    const setSize = vi.fn();
    mockUseSWRInfinite.mockReturnValue({
      data: [mockPage1WithMore],
      error: undefined,
      setSize,
      size: 1,
      isValidating: false,
      mutate: vi.fn(),
    });
    renderWithTheme(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect(setSize).toHaveBeenCalledWith(expect.any(Function));
  });

  it("shows No more encounters when reaching end", () => {
    mockUseSWRInfinite.mockReturnValue({
      data: [mockPage1],
      error: undefined,
      setSize: vi.fn(),
      size: 1,
      isValidating: false,
      mutate: vi.fn(),
    });
    renderWithTheme(<App />);
    expect(screen.getByText("No more encounters.")).toBeInTheDocument();
  });

  it("opens modal when table row is clicked", () => {
    mockUseSWRInfinite.mockReturnValue({
      data: [mockPage1],
      error: undefined,
      setSize: vi.fn(),
      size: 1,
      isValidating: false,
      mutate: vi.fn(),
    });
    renderWithTheme(<App />);
    expect(screen.getByTestId("modal-encounter-id")).toHaveTextContent("");
    fireEvent.click(screen.getByText("J.D."));
    expect(screen.getByTestId("modal-encounter-id")).toHaveTextContent(
      "enc_123"
    );
  });

  it("closes modal when onClose is called", () => {
    mockUseSWRInfinite.mockReturnValue({
      data: [mockPage1],
      error: undefined,
      setSize: vi.fn(),
      size: 1,
      isValidating: false,
      mutate: vi.fn(),
    });
    renderWithTheme(<App />);
    fireEvent.click(screen.getByText("J.D."));
    expect(screen.getByTestId("modal-encounter-id")).toHaveTextContent(
      "enc_123"
    );
    fireEvent.click(screen.getByRole("button", { name: "Close modal" }));
    expect(screen.getByTestId("modal-encounter-id")).toHaveTextContent("");
  });

  it("calls mutate when Retry is clicked on initial error", () => {
    const mutate = vi.fn();
    mockUseSWRInfinite.mockReturnValue({
      data: undefined,
      error: new Error("Failed to load encounters."),
      setSize: vi.fn(),
      size: 1,
      isValidating: false,
      mutate,
    });
    renderWithTheme(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(mutate).toHaveBeenCalled();
  });
});
