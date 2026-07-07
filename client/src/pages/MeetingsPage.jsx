import { useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Grid,
  InputAdornment,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import MeetingRoomRoundedIcon from "@mui/icons-material/MeetingRoomRounded";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { createMeetingRequest, getMeetingRequest } from "../api/authApi";
import PageHeader from "../components/PageHeader";
import { upsertMeetingRecord } from "../features/meetings/meetingsSlice";
import { formatDateTime, getInitials } from "../utils/format";

const toDateTimeLocalValue = (date) => {
  const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return offsetDate.toISOString().slice(0, 16);
};

function MeetingsPage() {
  const [meetingId, setMeetingId] = useState("");
  const [meetingTitle, setMeetingTitle] = useState("Quick team meeting");
  const [startTime, setStartTime] = useState(() => toDateTimeLocalValue(new Date()));
  const [endTime, setEndTime] = useState(() => toDateTimeLocalValue(new Date(Date.now() + 60 * 60 * 1000)));
  const [meetingError, setMeetingError] = useState("");
  const [isCreatingMeeting, setIsCreatingMeeting] = useState(false);
  const [isVerifyingMeeting, setIsVerifyingMeeting] = useState(false);
  const { token, user } = useSelector((state) => state.auth);
  const { history } = useSelector((state) => state.meetings);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const joinDisabled = useMemo(() => !meetingId.trim(), [meetingId]);

  const handleJoinRoom = async () => {
    if (!meetingId.trim()) {
      return;
    }

    try {
      setMeetingError("");
      setIsVerifyingMeeting(true);
      const response = await getMeetingRequest(meetingId.trim());
      const meeting = response.data.meeting;

      dispatch(
        upsertMeetingRecord({
          roomId: meeting.roomId,
          title: meeting.title,
          startTime: meeting.startTime,
          endTime: meeting.endTime,
          createdByName: meeting.createdBy?.name,
          role: "guest",
          joinedAt: new Date().toISOString(),
        })
      );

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

      const meeting = response.data.meeting;

      dispatch(
        upsertMeetingRecord({
          roomId: meeting.roomId,
          title: meeting.title,
          startTime: meeting.startTime,
          endTime: meeting.endTime,
          createdByName: user?.name,
          role: "host",
          joinedAt: new Date().toISOString(),
        })
      );

      navigate(`/room/${meeting.roomId}`);
    } catch (error) {
      setMeetingError(error.response?.data?.message || "Unable to create meeting.");
    } finally {
      setIsCreatingMeeting(false);
    }
  };

  return (
    <Box>
      <PageHeader title="Meetings" subtitle="Start a scheduled meeting or join an existing room with its meeting ID." />

      <Grid container spacing={2.5} alignItems="stretch">
        <Grid size={{ xs: 12, lg: 7 }}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, md: 2.5 },
              minHeight: "100%",
              borderRadius: 4,
              border: "1px solid rgba(255,255,255,0.08)",
              bgcolor: "background.paper",
            }}
          >
            <Stack spacing={2.25}>
              <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={1.5}>
                <Typography variant="h6">Start or join</Typography>
                <Chip
                  icon={<ShieldRoundedIcon />}
                  label={token ? "Signed session" : "Guest session"}
                  color={token ? "secondary" : "default"}
                  variant={token ? "filled" : "outlined"}
                  sx={{ alignSelf: { xs: "flex-start", sm: "center" } }}
                />
              </Stack>

              <Paper
                elevation={0}
                sx={{
                  p: { xs: 1.5, sm: 2 },
                  borderRadius: 3,
                  bgcolor: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <Stack spacing={2}>
                  {meetingError ? (
                    <Alert severity="error" sx={{ borderRadius: 2 }}>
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

                  <Stack spacing={1.25}>
                    <TextField
                      label="Meeting title"
                      size="small"
                      value={meetingTitle}
                      onChange={(event) => setMeetingTitle(event.target.value)}
                      variant="outlined"
                    />
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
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

        <Grid size={{ xs: 12, lg: 5 }}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, md: 2.5 },
              minHeight: "100%",
              borderRadius: 4,
              border: "1px solid rgba(255,255,255,0.08)",
              bgcolor: "background.paper",
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
              <GroupsRoundedIcon color="secondary" fontSize="small" />
              <Typography variant="h6">Meeting history</Typography>
            </Stack>

            {history.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                Meetings you create or join will appear here for quick access.
              </Typography>
            ) : (
              <List disablePadding>
                {history.map((item) => (
                  <ListItem
                    key={item.roomId}
                    sx={{ mb: 1, borderRadius: 3, border: "1px solid rgba(255,255,255,0.08)", bgcolor: "rgba(255,255,255,0.03)" }}
                    secondaryAction={
                      <Button size="small" onClick={() => navigate(`/room/${item.roomId}`)}>
                        Join
                      </Button>
                    }
                  >
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: item.role === "host" ? "primary.main" : "secondary.main" }}>
                        {getInitials(item.title || item.roomId)}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={item.title || "Untitled meeting"}
                      secondary={`${item.role === "host" ? "Hosted" : "Joined"} • ${formatDateTime(item.joinedAt)}`}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default MeetingsPage;
