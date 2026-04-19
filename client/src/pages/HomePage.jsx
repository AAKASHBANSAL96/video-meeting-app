import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Grid,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import MeetingRoomRoundedIcon from "@mui/icons-material/MeetingRoomRounded";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";
import StorageRoundedIcon from "@mui/icons-material/StorageRounded";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

function HomePage() {
  const [meetingId, setMeetingId] = useState("");
  const { token, user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const joinDisabled = useMemo(() => !meetingId.trim(), [meetingId]);

  const handleJoinRoom = () => {
    if (!meetingId.trim()) {
      return;
    }

    navigate(`/room/${meetingId.trim()}`);
  };

  const handleCreateRoom = () => {
    navigate(`/room/${crypto.randomUUID()}`);
  };

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, md: 7 }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 5 },
            minHeight: "100%",
            borderRadius: 6,
            overflow: "hidden",
            position: "relative",
            background:
              "linear-gradient(145deg, rgba(22, 34, 51, 0.92), rgba(38, 70, 83, 0.88) 40%, rgba(42, 157, 143, 0.80) 100%)",
            color: "common.white",
            boxShadow: "0 28px 80px rgba(22, 34, 51, 0.22)",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              top: -80,
              right: -30,
              width: 240,
              height: 240,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.08)",
            }}
          />
          <Stack spacing={3} sx={{ position: "relative", zIndex: 1 }}>
            <Chip label="Modern meeting experience" sx={{ alignSelf: "flex-start", color: "common.white", bgcolor: "rgba(255,255,255,0.16)" }} />
            <Typography variant="h1" sx={{ maxWidth: 640 }}>
              Meet fast. Sign in cleanly. Keep your session safe.
            </Typography>
            <Typography variant="body1" sx={{ maxWidth: 580, color: "rgba(255,255,255,0.82)", fontSize: "1.1rem" }}>
              Your app now has a React frontend, Redux-persisted auth, MUI styling, MongoDB-ready registration/login, and Google sign-in support hooks.
            </Typography>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} useFlexGap flexWrap="wrap">
              <Chip icon={<ShieldRoundedIcon />} label="JWT auth + persisted storage" sx={{ color: "common.white", bgcolor: "rgba(255,255,255,0.12)" }} />
              <Chip icon={<StorageRoundedIcon />} label="MongoDB-backed users" sx={{ color: "common.white", bgcolor: "rgba(255,255,255,0.12)" }} />
              <Chip icon={<AutoAwesomeRoundedIcon />} label="MUI polish" sx={{ color: "common.white", bgcolor: "rgba(255,255,255,0.12)" }} />
            </Stack>

            <Paper
              elevation={0}
              sx={{
                p: 2,
                mt: 1,
                borderRadius: 4,
                backgroundColor: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.16)",
              }}
            >
              <Stack spacing={2}>
                <Typography variant="h6">Jump into a room</Typography>
                <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
                  <TextField
                    fullWidth
                    value={meetingId}
                    onChange={(event) => setMeetingId(event.target.value)}
                    placeholder="Paste a room ID like 47464470-a22b-4b2a-932b-b7c1fd2708b2"
                    variant="outlined"
                    InputProps={{
                      sx: {
                        bgcolor: "rgba(255,255,255,0.92)",
                        borderRadius: 3,
                      },
                    }}
                  />
                  <Button
                    variant="contained"
                    color="primary"
                    endIcon={<ArrowForwardRoundedIcon />}
                    disabled={joinDisabled}
                    onClick={handleJoinRoom}
                    sx={{ minWidth: { md: 160 } }}
                  >
                    Join
                  </Button>
                </Stack>
                <Button variant="outlined" color="inherit" onClick={handleCreateRoom} sx={{ alignSelf: "flex-start", borderRadius: 3 }}>
                  Create New Meeting
                </Button>
              </Stack>
            </Paper>
          </Stack>
        </Paper>
      </Grid>

      <Grid size={{ xs: 12, md: 5 }}>
        <Stack spacing={3}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 5,
              bgcolor: "rgba(255,255,255,0.82)",
              border: "1px solid rgba(15, 23, 42, 0.08)",
              boxShadow: "0 20px 48px rgba(15, 23, 42, 0.08)",
            }}
          >
            <Stack spacing={2}>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                Session status
              </Typography>
              {token && user ? (
                <Alert severity="success" sx={{ borderRadius: 3 }}>
                  Logged in as {user.name} ({user.email})
                </Alert>
              ) : (
                <Alert severity="info" sx={{ borderRadius: 3 }}>
                  Sign in or register to keep your account details and token persisted in local storage.
                </Alert>
              )}
            </Stack>
          </Paper>

          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 5,
              bgcolor: "rgba(255,255,255,0.78)",
              border: "1px solid rgba(15, 23, 42, 0.08)",
            }}
          >
            <Stack spacing={2}>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                What changed
              </Typography>
              <Stack spacing={1.5}>
                <Chip icon={<MeetingRoomRoundedIcon />} label="Improved landing page with join/create flow" variant="outlined" />
                <Chip icon={<ShieldRoundedIcon />} label="Register, login, JWT and Google auth flow" variant="outlined" />
                <Chip icon={<StorageRoundedIcon />} label="Redux persisted user and access token" variant="outlined" />
              </Stack>
            </Stack>
          </Paper>
        </Stack>
      </Grid>
    </Grid>
  );
}

export default HomePage;
