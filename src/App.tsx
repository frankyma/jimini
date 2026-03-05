import useSWRInfinite from "swr/infinite";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import "./App.css";
import type { EncountersResponse } from "./api/mockEncounters";
import {
  fetchPage,
  getKey,
  swrOptions,
} from "./utils/encountersSwr";

function formatEncounterType(type: string): string {
  return type.replace(/_/g, " ");
}

function App() {
  const { data, error, setSize, isValidating, mutate } =
    useSWRInfinite<EncountersResponse>(getKey, fetchPage, swrOptions);

  const encounters = data?.flatMap((page) => page.encounters) ?? [];

  const isLoadingInitial = !data && !error;
  const lastPage = data?.[data.length - 1];
  const isReachingEnd = !!lastPage && !lastPage.pagination.hasMore;

  const loadMore = () => setSize((prev) => prev + 1);

  const isInitialError = error && encounters.length === 0;

  if (isInitialError) {
    return (
      <div className="app-root">
        <h1>Patient Encounters</h1>
        <p className="encounter-error">{error.message}</p>
        <button
          type="button"
          className="load-more-btn"
          onClick={() => mutate()}
          disabled={isValidating}
        >
          {isValidating ? "Retrying…" : "Retry"}
        </button>
      </div>
    );
  }

  if (isLoadingInitial) {
    return <div className="app-root">Loading encounters…</div>;
  }

  if (encounters.length === 0) {
    return (
      <div className="app-root">
        <h1>Patient Encounters</h1>
        <p className="encounter-empty">No encounters found.</p>
      </div>
    );
  }

  return (
    <div className="app-root">
      <h1>Patient Encounters</h1>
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
              <TableRow key={encounter.id} hover>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{encounter.patientInitials}</TableCell>
                <TableCell>
                  {new Date(encounter.encounterDate).toLocaleString()}
                </TableCell>
                <TableCell>
                  {formatEncounterType(encounter.encounterType)}
                </TableCell>
                <TableCell>{encounter.status}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Box component="div" className="encounter-loader">
        {error ? (
          <>
            <p className="encounter-error">{error.message}</p>
            <button
              type="button"
              className="load-more-btn"
              onClick={() => mutate()}
              disabled={isValidating}
            >
              {isValidating ? "Retrying…" : "Retry"}
            </button>
          </>
        ) : isReachingEnd ? (
          <span className="encounter-loader-message">No more encounters.</span>
        ) : (
          <button
            type="button"
            className="load-more-btn"
            onClick={loadMore}
            disabled={isValidating}
          >
            {isValidating ? "Loading…" : "Load more"}
          </button>
        )}
      </Box>
    </div>
  );
}

export default App;
