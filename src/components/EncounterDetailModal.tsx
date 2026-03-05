import useSWR from "swr";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Modal from "@mui/material/Modal";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { Encounter } from "../api/mockEncounters";
import { mockGetEncounterById } from "../api/mockEncounters";

function formatEncounterType(type: string): string {
  return type.replace(/_/g, " ");
}

function statusChipColor(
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
    shouldRetryOnError: false,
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
            <Stack spacing={2} divider={<Divider />}>
              <Box>
                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                  Overview
                </Typography>
                <List dense disablePadding>
                  <ListItem sx={{ py: 0 }}>
                    <ListItemText
                      primary={<Typography variant="body2">Patient</Typography>}
                      secondary={
                        <Typography variant="body1">
                          {encounter.patientInitials}
                        </Typography>
                      }
                    />
                  </ListItem>
                  <ListItem sx={{ py: 0 }}>
                    <ListItemText
                      primary={<Typography variant="body2">Date</Typography>}
                      secondary={
                        <Typography variant="body1">
                          {new Date(
                            encounter.encounterDate
                          ).toLocaleString()}
                        </Typography>
                      }
                    />
                  </ListItem>
                  <ListItem sx={{ py: 0 }}>
                    <ListItemText
                      primary={<Typography variant="body2">Type</Typography>}
                      secondary={
                        <Chip
                          label={formatEncounterType(encounter.encounterType)}
                          size="small"
                          variant="outlined"
                          sx={{ mt: 0.5 }}
                        />
                      }
                    />
                  </ListItem>
                  <ListItem sx={{ py: 0 }}>
                    <ListItemText
                      primary={
                        <Typography variant="body2">Duration</Typography>
                      }
                      secondary={
                        <Typography variant="body1">
                          {encounter.duration} min
                        </Typography>
                      }
                    />
                  </ListItem>
                  <ListItem sx={{ py: 0 }}>
                    <ListItemText
                      primary={
                        <Typography variant="body2">Status</Typography>
                      }
                      secondary={
                        <Chip
                          label={formatEncounterType(encounter.status)}
                          size="small"
                          color={statusChipColor(encounter.status)}
                          sx={{ mt: 0.5 }}
                        />
                      }
                    />
                  </ListItem>
                </List>
              </Box>
              <Box>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                  sx={{ mb: 1 }}
                >
                  Notes
                </Typography>
                <Paper variant="outlined" sx={{ p: 1.5, bgcolor: "grey.50" }}>
                  <Typography variant="body2" color="text.secondary">
                    {encounter.notes}
                  </Typography>
                </Paper>
              </Box>
              {encounter.assessments &&
                encounter.assessments.length > 0 && (
                  <Box>
                    <Typography
                      variant="subtitle2"
                      color="text.secondary"
                      sx={{ mb: 1 }}
                    >
                      Assessments
                    </Typography>
                    <List dense disablePadding>
                      {encounter.assessments.map((a, i) => (
                        <ListItem key={i} sx={{ py: 0 }}>
                          <ListItemText
                            primary={
                              <Typography variant="body2">{a.name}</Typography>
                            }
                            secondary={
                              <Typography variant="body1">
                                Score: {a.score}
                              </Typography>
                            }
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                )}
            </Stack>
          )}
        </Box>
        <Button variant="outlined" onClick={onClose}>
          Close
        </Button>
      </Box>
    </Modal>
  );
}
