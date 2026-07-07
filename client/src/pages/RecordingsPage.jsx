import { Alert, Box, Button, IconButton, List, ListItem, ListItemIcon, ListItemText, Paper, Stack, Typography } from "@mui/material";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import DownloadDoneRoundedIcon from "@mui/icons-material/DownloadDoneRounded";
import RadioButtonCheckedRoundedIcon from "@mui/icons-material/RadioButtonCheckedRounded";
import VideoLibraryRoundedIcon from "@mui/icons-material/VideoLibraryRounded";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import PageHeader from "../components/PageHeader";
import { removeRecording } from "../features/meetings/meetingsSlice";
import { formatDateTime } from "../utils/format";

function RecordingsPage() {
  const { recordings } = useSelector((state) => state.meetings);
  const dispatch = useDispatch();

  return (
    <Box>
      <PageHeader title="Recordings" subtitle="A log of the meeting recordings you've saved from this browser." />

      <Alert severity="info" icon={<DownloadDoneRoundedIcon fontSize="small" />} sx={{ borderRadius: 3, mb: 2.5 }}>
        Recordings are saved as a video file straight to your device's downloads when you stop recording in a
        meeting. This page only tracks the log of what you've recorded, not the video itself.
      </Alert>

      <Paper elevation={0} sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 4, border: "1px solid rgba(255,255,255,0.08)", bgcolor: "background.paper" }}>
        {recordings.length === 0 ? (
          <Stack spacing={1.5} alignItems="flex-start" sx={{ py: 3 }}>
            <VideoLibraryRoundedIcon sx={{ fontSize: 32, color: "text.secondary" }} />
            <Typography color="text.secondary" variant="body2">
              No recordings yet. Start a meeting and hit "Record" from the controls bar to capture your screen.
            </Typography>
            <Button component={Link} to="/meetings" size="small" variant="outlined" startIcon={<RadioButtonCheckedRoundedIcon />}>
              Start a meeting
            </Button>
          </Stack>
        ) : (
          <List disablePadding>
            {recordings.map((recording) => (
              <ListItem
                key={recording.id}
                sx={{ mb: 1, borderRadius: 3, border: "1px solid rgba(255,255,255,0.08)", bgcolor: "rgba(255,255,255,0.03)" }}
                secondaryAction={
                  <IconButton edge="end" size="small" onClick={() => dispatch(removeRecording(recording.id))}>
                    <DeleteOutlineRoundedIcon fontSize="small" />
                  </IconButton>
                }
              >
                <ListItemIcon>
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: 2,
                      display: "grid",
                      placeItems: "center",
                      color: "#fff",
                      background: "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
                    }}
                  >
                    <VideoLibraryRoundedIcon fontSize="small" />
                  </Box>
                </ListItemIcon>
                <ListItemText
                  primary={recording.title}
                  secondary={`${formatDateTime(recording.createdAt)} • ${recording.filename}`}
                />
              </ListItem>
            ))}
          </List>
        )}
      </Paper>
    </Box>
  );
}

export default RecordingsPage;
