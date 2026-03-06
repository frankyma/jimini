import { useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import useSWRInfinite from "swr/infinite";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { EncounterDetailModal } from "./components/EncounterDetailModal";
import "./App.css";
import type { EncountersResponse } from "./api/mockEncounters";
import { formatEncounterType, statusChipColor } from "./utils/encounterUtils";
import { fetchPage, getKey, swrOptions } from "./utils/encountersSwr";

const ROW_HEIGHT = 52;
const COLUMNS_GRID =
  "60px minmax(100px, 1fr) minmax(160px, 1fr) minmax(120px, 1fr) minmax(120px, 1fr)";
const cellSx = {
  py: 1.25,
  px: 2,
  borderBottom: 1,
  borderColor: "divider",
  display: "flex",
  alignItems: "center",
};

function App() {
  const [selectedEncounterId, setSelectedEncounterId] = useState<string>("");
  const tableContainerRef = useRef<HTMLDivElement>(null);

  const { data, error, setSize, size, isValidating, mutate } =
    useSWRInfinite<EncountersResponse>(getKey, fetchPage, swrOptions);

  const encounters = data?.flatMap((page) => page.encounters) ?? [];

  const isLoadingInitial = !data && !error;
  const lastPage = data?.[data.length - 1];
  const isReachingEnd = !!lastPage && !lastPage.pagination.hasMore;

  const loadMore = () => setSize((prev) => prev + 1);

  const handleRetry = () => {
    if (data && data.length > 0) {
      mutate(data, {
        revalidate: (_pageData, key) => key === `/api/encounters?page=${size}`,
      });
    } else {
      mutate();
    }
  };

  const handleRowClick = (id: string) => setSelectedEncounterId(id);

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Virtual returns non-memoizable functions; safe for our usage
  const rowVirtualizer = useVirtualizer({
    count: encounters.length,
    getScrollElement: () => tableContainerRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 5,
  });

  const isInitialError = error && encounters.length === 0;

  if (isInitialError) {
    return (
      <Box className="app-root" sx={{ p: 3 }}>
        <Typography variant="h5" component="h1" sx={{ mb: 2 }}>
          Patient Encounters
        </Typography>
        <Typography color="error" sx={{ mb: 2 }}>
          {error.message}
        </Typography>
        <Button
          variant="contained"
          onClick={handleRetry}
          disabled={isValidating}
          startIcon={
            isValidating ? <CircularProgress size={16} color="inherit" /> : null
          }
        >
          {isValidating ? "Retrying…" : "Retry"}
        </Button>
      </Box>
    );
  }

  if (isLoadingInitial) {
    return (
      <Box
        className="app-root"
        sx={{ p: 3, display: "flex", alignItems: "center", gap: 2 }}
      >
        <CircularProgress size={24} />
        <Typography>Loading encounters…</Typography>
      </Box>
    );
  }

  if (encounters.length === 0) {
    return (
      <Box className="app-root" sx={{ p: 3 }}>
        <Typography variant="h5" component="h1" sx={{ mb: 2 }}>
          Patient Encounters
        </Typography>
        <Typography color="text.secondary">No encounters found.</Typography>
      </Box>
    );
  }

  return (
    <Box className="app-root" sx={{ p: 3 }}>
      <EncounterDetailModal
        encounterId={selectedEncounterId}
        onClose={() => setSelectedEncounterId("")}
      />
      <Typography variant="h5" component="h1" sx={{ mb: 2 }}>
        Patient Encounters
      </Typography>
      <Paper sx={{ mb: 2, overflow: "hidden" }}>
        <Box
          ref={tableContainerRef}
          sx={{
            height: 400,
            overflow: "auto",
            display: "grid",
            gridTemplateColumns: COLUMNS_GRID,
          }}
          role="table"
          aria-label="Patient encounters"
        >
          <Box
            sx={{
              display: "contents",
              "& > *": {
                ...cellSx,
                position: "sticky",
                top: 0,
                zIndex: 1,
                bgcolor: "background.paper",
                fontWeight: 600,
              },
            }}
          >
            <Box>#</Box>
            <Box>Patient</Box>
            <Box>Date</Box>
            <Box>Type</Box>
            <Box>Status</Box>
          </Box>
          <Box
            sx={{
              gridColumn: "1 / -1",
              position: "relative",
              height: `${rowVirtualizer.getTotalSize()}px`,
            }}
          >
            {(rowVirtualizer.getVirtualItems().length > 0
              ? rowVirtualizer.getVirtualItems()
              : encounters.map((_, i) => ({
                  key: i,
                  index: i,
                  start: i * ROW_HEIGHT,
                  size: ROW_HEIGHT,
                }))
            ).map((virtualRow) => {
              const encounter = encounters[virtualRow.index];
              return (
                <Box
                  key={encounter.id}
                  onClick={() => handleRowClick(encounter.id)}
                  sx={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    transform: `translateY(${virtualRow.start}px)`,
                    height: ROW_HEIGHT,
                    display: "grid",
                    gridTemplateColumns: COLUMNS_GRID,
                    cursor: "pointer",
                    "&:hover": { bgcolor: "action.hover" },
                    "& > *": cellSx,
                  }}
                >
                  <Box>{virtualRow.index + 1}</Box>
                  <Box>{encounter.patientInitials}</Box>
                  <Box>
                    {new Date(encounter.encounterDate).toLocaleString()}
                  </Box>
                  <Box>{formatEncounterType(encounter.encounterType)}</Box>
                  <Box>
                    <Chip
                      label={formatEncounterType(encounter.status)}
                      size="small"
                      color={statusChipColor(encounter.status)}
                    />
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Box>
      </Paper>
      <Box sx={{ pt: 2 }}>
        {error ? (
          <>
            <Typography color="error" sx={{ mb: 1 }}>
              {error.message}
            </Typography>
            <Button
              variant="contained"
              onClick={handleRetry}
              disabled={isValidating}
              startIcon={
                isValidating ? (
                  <CircularProgress size={16} color="inherit" />
                ) : null
              }
            >
              {isValidating ? "Retrying…" : "Retry"}
            </Button>
          </>
        ) : isReachingEnd ? (
          <Typography color="text.secondary">No more encounters.</Typography>
        ) : (
          <Button
            variant="contained"
            onClick={loadMore}
            disabled={isValidating}
            startIcon={
              isValidating ? (
                <CircularProgress size={16} color="inherit" />
              ) : null
            }
          >
            {isValidating ? "Loading…" : "Load more"}
          </Button>
        )}
      </Box>
    </Box>
  );
}

export default App;
