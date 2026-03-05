import useSWR from "swr";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Modal from "@mui/material/Modal";
import Typography from "@mui/material/Typography";
import type { Encounter } from "../api/mockEncounters";
import { mockGetEncounterById } from "../api/mockEncounters";

const fetchEncounterById = (key: string): Promise<Encounter> => {
  const id = key.replace(/^\/api\/encounters\//, "");
  return mockGetEncounterById(id);
};

type EncounterDetailModalProps = {
  encounterId: string;
  onClose: () => void;
};

export function EncounterDetailModal({
  encounterId,
  onClose,
}: EncounterDetailModalProps) {
  const open = !!encounterId;
  const key = open ? `/api/encounters/${encounterId}` : null;
  const {
    data: encounter,
    error,
    isLoading,
    mutate,
  } = useSWR<Encounter>(key, fetchEncounterById, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      aria-labelledby="encounter-detail-title"
    >
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: { xs: "90%", sm: 560 },
          maxHeight: "80vh",
          bgcolor: "background.paper",
          boxShadow: 24,
          borderRadius: 1,
          p: 3,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <Typography
          id="encounter-detail-title"
          variant="h6"
          component="h2"
          sx={{ mb: 2 }}
        >
          Encounter details
        </Typography>
        <Box sx={{ flex: 1, overflow: "auto", mb: 2 }}>
          {isLoading && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, py: 2 }}>
              <CircularProgress size={24} />
              <Typography>Loading encounter…</Typography>
            </Box>
          )}
          {error && (
            <>
              <Typography color="error" sx={{ mb: 1 }}>
                {error.message}
              </Typography>
              <Button variant="contained" onClick={() => mutate()} size="small">
                Retry
              </Button>
            </>
          )}
          {encounter && !error && (
            <Typography
              component="pre"
              sx={{
                fontFamily: "monospace",
                fontSize: "0.8rem",
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
            >
              {JSON.stringify(encounter, null, 2)}
            </Typography>
          )}
        </Box>
        <Button variant="outlined" onClick={onClose}>
          Close
        </Button>
      </Box>
    </Modal>
  );
}
