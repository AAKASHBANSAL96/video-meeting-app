import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Grid,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import MeetingRoomRoundedIcon from "@mui/icons-material/MeetingRoomRounded";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { createMeetingRequest, getMeetingRequest } from "../api/authApi";

const toDateTimeLocalValue = (date) => {
  const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return offsetDate.toISOString().slice(0, 16);
};

function HomePage() {
  const [meetingId, setMeetingId] = useState("");
  const [meetingTitle, setMeetingTitle] = useState("Quick team meeting");
  const [startTime, setStartTime] = useState(() => toDateTimeLocalValue(new Date()));
  const [endTime, setEndTime] = useState(() => toDateTimeLocalValue(new Date(Date.now() + 60 * 60 * 1000)));
  const [meetingError, setMeetingError] = useState("");
  const [isCreatingMeeting, setIsCreatingMeeting] = useState(false);
  const [isVerifyingMeeting, setIsVerifyingMeeting] = useState(false);
  const { token, user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const joinDisabled = useMemo(() => !meetingId.trim(), [meetingId]);

  const handleJoinRoom = async () => {
    if (!meetingId.trim()) {
      return;
    }

    try {
      setMeetingError("");
      setIsVerifyingMeeting(true);
      await getMeetingRequest(meetingId.trim());
      navigate(`/room/${meetingId.trim()}`);
    } catch (error) {
      setMeetingError(error.response?.data?.message || "Meeting ID is not valid.");
    } finally {
      setIsVerifyingMeeting(false);
    }
  };

  const handleCreateRoom = async () => {
    try {
      setMeetingError("");
      setIsCreatingMeeting(true);
      const response = await createMeetingRequest(
        {
          title: meetingTitle,
          startTime,
          endTime,
          createdByName: user?.name,
        },
        token
      );

      navigate(`/room/${response.data.meeting.roomId}`);
    } catch (error) {
      setMeetingError(error.response?.data?.message || "Unable to create meeting.");
    } finally {
      setIsCreatingMeeting(false);
    }
  };

  return (
    <Grid container spacing={2.5} alignItems="stretch">
      <Grid size={{ xs: 12, md: 8 }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, md: 2.5 },
            minHeight: "100%",
            borderRadius: 1,
            overflow: "hidden",
            position: "relative",
            bgcolor: "rgba(255,255,255,0.9)",
            border: "1px solid rgba(15, 23, 42, 0.08)",
            boxShadow: "0 18px 48px rgba(15, 23, 42, 0.08)",
          }}
        >
          <Stack spacing={2.25}>
            <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={1.5}>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 600, fontSize: { xs: 20, md: 22 } }}>
                  Meetings
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, maxWidth: 560 }}>
                  Start a scheduled meeting or join an existing room with its meeting ID.
                </Typography>
              </Box>
              <Chip
                icon={<ShieldRoundedIcon />}
                label={token ? "Signed session" : "Guest session"}
                color={token ? "secondary" : "default"}
                variant={token ? "filled" : "outlined"}
                sx={{ alignSelf: { xs: "flex-start", sm: "center" }, fontWeight: 600 }}
              />
            </Stack>

            <Paper
              elevation={0}
              sx={{
                p: { xs: 1.5, sm: 2 },
                borderRadius: 1,
                backgroundColor: "#f8fafc",
                border: "1px solid rgba(15, 23, 42, 0.08)",
              }}
            >
              <Stack spacing={2}>
                {meetingError ? (
                  <Alert severity="error" sx={{ borderRadius: 1, fontSize: 13 }}>
                    {meetingError}
                  </Alert>
                ) : null}

                <Stack spacing={1}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    Join a room
                  </Typography>
                  <Stack direction={{ xs: "column", md: "row" }} spacing={1.25}>
                    <TextField
                      fullWidth
                      size="small"
                      value={meetingId}
                      onChange={(event) => setMeetingId(event.target.value)}
                      placeholder="Paste a room ID"
                      variant="outlined"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <MeetingRoomRoundedIcon fontSize="small" />
                          </InputAdornment>
                        ),
                      }}
                    />
                    <Button
                      variant="contained"
                      color="primary"
                      endIcon={<ArrowForwardRoundedIcon />}
                      disabled={joinDisabled || isVerifyingMeeting}
                      onClick={handleJoinRoom}
                      sx={{ minWidth: { md: 128 }, py: 0.75 }}
                    >
                      {isVerifyingMeeting ? "Checking" : "Join"}
                    </Button>
                  </Stack>
                </Stack>

                <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
                  <Stack spacing={1.25} sx={{ flex: 1 }}>
                    <TextField
                      label="Meeting title"
                      size="small"
                      value={meetingTitle}
                      onChange={(event) => setMeetingTitle(event.target.value)}
                      variant="outlined"
                    />
                  </Stack>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} sx={{ flex: 1 }}>
                    <TextField
                      label="Start time"
                      size="small"
                      type="datetime-local"
                      value={startTime}
                      onChange={(event) => setStartTime(event.target.value)}
                      InputLabelProps={{ shrink: true }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <CalendarMonthRoundedIcon fontSize="small" />
                          </InputAdornment>
                        ),
                      }}
                    />
                    <TextField
                      label="End time"
                      size="small"
                      type="datetime-local"
                      value={endTime}
                      onChange={(event) => setEndTime(event.target.value)}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Stack>
                </Stack>
                <Stack direction="row" justifyContent="flex-end">
                  <Button
                    variant="contained"
                    color="secondary"
                    onClick={handleCreateRoom}
                    disabled={isCreatingMeeting}
                    sx={{ py: 0.75 }}
                  >
                    {isCreatingMeeting ? "Creating" : "Create meeting"}
                  </Button>
                </Stack>
              </Stack>
            </Paper>
          </Stack>
        </Paper>
      </Grid>

      <Grid size={{ xs: 12, md: 4 }}>
        <Stack spacing={2.5}>
          <Paper
            elevation={0}
            sx={{
              p: 2,
              borderRadius: 1,
              bgcolor: "rgba(255,255,255,0.9)",
              border: "1px solid rgba(15, 23, 42, 0.08)",
              boxShadow: "0 18px 48px rgba(15, 23, 42, 0.08)",
            }}
          >
            <Stack spacing={1.5}>
              <Typography variant="h6" sx={{ fontWeight: 600, fontSize: 18 }}>
                Session status
              </Typography>
              {token && user ? (
                <Alert severity="success" sx={{ borderRadius: 1, fontSize: 13 }}>
                  Logged in as {user.name} ({user.email})
                </Alert>
              ) : (
                <Alert severity="info" sx={{ borderRadius: 1, fontSize: 13 }}>
                  Sign in to save your account details for future meetings.
                </Alert>
              )}
            </Stack>
          </Paper>
        </Stack>
      </Grid>
    </Grid>
  );
}

export default HomePage;
