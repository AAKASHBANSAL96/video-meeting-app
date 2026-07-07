import { useState } from "react";
import { Alert, Box, Button, InputAdornment, Paper, Stack, TextField, Typography } from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import LoginRoundedIcon from "@mui/icons-material/LoginRounded";
import MeetingRoomRoundedIcon from "@mui/icons-material/MeetingRoomRounded";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import { getMeetingRequest } from "../api/authApi";
import PageHeader from "../components/PageHeader";
import { upsertMeetingRecord } from "../features/meetings/meetingsSlice";

function JoinMeetingPage() {
  const [meetingId, setMeetingId] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleJoin = async (event) => {
    event.preventDefault();
    const trimmedId = meetingId.trim();

    if (!trimmedId) {
      return;
    }

    try {
      setError("");
      setIsVerifying(true);
      const response = await getMeetingRequest(trimmedId);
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

      navigate(`/room/${trimmedId}`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Meeting ID is not valid.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <Box>
      <PageHeader title="Join Meeting" subtitle="Enter a meeting ID to jump straight into a live room." />

      <Box sx={{ maxWidth: 520 }}>
        <Paper
          elevation={0}
          sx={{ p: { xs: 2.5, md: 3.5 }, borderRadius: 4, border: "1px solid rgba(255,255,255,0.08)", bgcolor: "background.paper" }}
        >
          <Stack spacing={2.5} component="form" onSubmit={handleJoin}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: 3,
                display: "grid",
                placeItems: "center",
                color: "#fff",
                background: "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
              }}
            >
              <LoginRoundedIcon />
            </Box>

            {error ? (
              <Alert severity="error" sx={{ borderRadius: 2 }}>
                {error}
              </Alert>
            ) : null}

            <TextField
              label="Meeting ID"
              value={meetingId}
              onChange={(event) => setMeetingId(event.target.value)}
              placeholder="e.g. 8f2a1c9d-..."
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <MeetingRoomRoundedIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
              autoFocus
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              endIcon={<ArrowForwardRoundedIcon />}
              disabled={!meetingId.trim() || isVerifying}
            >
              {isVerifying ? "Checking meeting..." : "Join Meeting"}
            </Button>

            <Typography variant="body2" color="text.secondary">
              Don't have an ID? <Link to="/meetings">Create a new meeting</Link> instead.
            </Typography>
          </Stack>
        </Paper>
      </Box>
    </Box>
  );
}

export default JoinMeetingPage;
