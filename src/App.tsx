import { useState } from "react";
import useSWRInfinite from "swr/infinite";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { EncounterDetailModal } from "./components/EncounterDetailModal";
import "./App.css";
import type { EncountersResponse } from "./api/mockEncounters";
import {
  formatEncounterType,
  statusChipColor,
} from "./utils/encounterUtils";
import { fetchPage, getKey, swrOptions } from "./utils/encountersSwr";

function App() {
  const [selectedEncounterId, setSelectedEncounterId] = useState<string>("");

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
        revalidate: (_pageData, key) =>
          key === `/api/encounters?page=${size}`,
      });
    } else {
      mutate();
    }
  };

  const handleRowClick = (id: string) => setSelectedEncounterId(id);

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
      <TableContainer component={Paper} sx={{ mb: 2 }}>
        <Table size="small" aria-label="Patient encounters">
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>#</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Patient</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {encounters.map((encounter, index) => (
              <TableRow
                key={encounter.id}
                hover
                onClick={() => handleRowClick(encounter.id)}
                sx={{ cursor: "pointer" }}
              >
                <TableCell>{index + 1}</TableCell>
                <TableCell>{encounter.patientInitials}</TableCell>
                <TableCell>
                  {new Date(encounter.encounterDate).toLocaleString()}
                </TableCell>
                <TableCell>
                  {formatEncounterType(encounter.encounterType)}
                </TableCell>
                <TableCell>
                  <Chip
                    label={formatEncounterType(encounter.status)}
                    size="small"
                    color={statusChipColor(encounter.status)}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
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
