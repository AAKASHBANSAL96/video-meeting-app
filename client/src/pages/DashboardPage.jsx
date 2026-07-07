import { useMemo } from "react";
import { Box, Button, Chip, Grid, Paper, Stack, Typography } from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import EventAvailableRoundedIcon from "@mui/icons-material/EventAvailableRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import LoginRoundedIcon from "@mui/icons-material/LoginRounded";
import VideoLibraryRoundedIcon from "@mui/icons-material/VideoLibraryRounded";
import VideocamRoundedIcon from "@mui/icons-material/VideocamRounded";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

import PageHeader from "../components/PageHeader";
import { formatDayLabel, formatTimeLabel } from "../utils/format";

const STAT_ACCENTS = [
  { color: "#6366F1", bg: "rgba(99,102,241,0.14)" },
  { color: "#10B981", bg: "rgba(16,185,129,0.14)" },
  { color: "#F59E0B", bg: "rgba(245,158,11,0.14)" },
  { color: "#8B5CF6", bg: "rgba(139,92,246,0.14)" },
];

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.25,
        borderRadius: 4,
        height: "100%",
        border: "1px solid rgba(255,255,255,0.08)",
        bgcolor: "background.paper",
      }}
    >
      <Stack spacing={1.25}>
        <Box
          sx={{
            width: 42,
            height: 42,
            borderRadius: 2.5,
            display: "grid",
            placeItems: "center",
            color: accent.color,
            bgcolor: accent.bg,
          }}
        >
          <Icon fontSize="small" />
        </Box>
        <Typography variant="h4" sx={{ fontSize: 26 }}>
          {value}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
      </Stack>
    </Paper>
  );
}

function DashboardPage() {
  const { user, token } = useSelector((state) => state.auth);
  const { history, recordings } = useSelector((state) => state.meetings);

  const upcoming = useMemo(() => {
    const now = Date.now();
    return history
      .filter((item) => item.startTime && new Date(item.startTime).getTime() >= now)
      .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
      .slice(0, 5);
  }, [history]);

  const hostedCount = useMemo(() => history.filter((item) => item.role === "host").length, [history]);

  const stats = [
    { icon: GroupsRoundedIcon, label: "Meetings hosted", value: hostedCount },
    { icon: EventAvailableRoundedIcon, label: "Upcoming meetings", value: upcoming.length },
    { icon: VideoLibraryRoundedIcon, label: "Recordings saved", value: recordings.length },
    { icon: VideocamRoundedIcon, label: "Total meetings joined", value: history.length },
  ];

  return (
    <Box>
      <PageHeader
        title={`Welcome${user?.name ? `, ${user.name.split(" ")[0]}` : ""}`}
        subtitle="Here's what's happening with your meetings today."
        action={
          <Stack direction="row" spacing={1.25}>
            <Button component={Link} to="/join" variant="outlined" color="secondary" startIcon={<LoginRoundedIcon />}>
              Join Meeting
            </Button>
            <Button component={Link} to="/meetings" variant="contained" startIcon={<AddRoundedIcon />}>
              New Meeting
            </Button>
          </Stack>
        }
      />

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {stats.map((stat, index) => (
          <Grid key={stat.label} size={{ xs: 6, md: 3 }}>
            <StatCard icon={stat.icon} label={stat.label} value={stat.value} accent={STAT_ACCENTS[index % STAT_ACCENTS.length]} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Paper elevation={0} sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 4, border: "1px solid rgba(255,255,255,0.08)", bgcolor: "background.paper", height: "100%" }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="h6">Upcoming meetings</Typography>
              <Button component={Link} to="/calendar" size="small" endIcon={<ArrowForwardRoundedIcon fontSize="small" />}>
                View calendar
              </Button>
            </Stack>

            {upcoming.length === 0 ? (
              <Stack spacing={1.5} alignItems="flex-start" sx={{ py: 3 }}>
                <CalendarMonthRoundedIcon sx={{ color: "text.secondary", fontSize: 32 }} />
                <Typography color="text.secondary" variant="body2">
                  No upcoming meetings scheduled yet. Create one to see it here.
                </Typography>
                <Button component={Link} to="/meetings" size="small" variant="outlined">
                  Schedule a meeting
                </Button>
              </Stack>
            ) : (
              <Stack spacing={1.25}>
                {upcoming.map((item) => (
                  <Stack
                    key={item.roomId}
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={1.5}
                    sx={{ p: 1.5, borderRadius: 3, border: "1px solid rgba(255,255,255,0.08)", bgcolor: "rgba(255,255,255,0.03)" }}
                  >
                    <Stack spacing={0.25} sx={{ minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {item.title || "Untitled meeting"}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatDayLabel(item.startTime)} • {formatTimeLabel(item.startTime)}
                      </Typography>
                    </Stack>
                    <Button component={Link} to={`/room/${item.roomId}`} size="small" variant="contained">
                      Join
                    </Button>
                  </Stack>
                ))}
              </Stack>
            )}
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Stack spacing={2.5} sx={{ height: "100%" }}>
            <Paper elevation={0} sx={{ p: 2.25, borderRadius: 4, border: "1px solid rgba(255,255,255,0.08)", bgcolor: "background.paper" }}>
              <Typography variant="h6" sx={{ mb: 1.5 }}>
                Account status
              </Typography>
              {token && user ? (
                <Stack spacing={0.5}>
                  <Chip label={`Signed in as ${user.name}`} color="secondary" sx={{ alignSelf: "flex-start" }} />
                  <Typography variant="caption" color="text.secondary">
                    {user.email}
                  </Typography>
                </Stack>
              ) : (
                <Stack spacing={1.25}>
                  <Typography variant="body2" color="text.secondary">
                    Sign in to save meeting history and access it from any device.
                  </Typography>
                  <Button component={Link} to="/login" variant="contained" size="small" sx={{ alignSelf: "flex-start" }}>
                    Login
                  </Button>
                </Stack>
              )}
            </Paper>

            <Paper elevation={0} sx={{ p: 2.25, borderRadius: 4, border: "1px solid rgba(255,255,255,0.08)", bgcolor: "background.paper", flex: 1 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                <Typography variant="h6">Recent recordings</Typography>
                <Button component={Link} to="/recordings" size="small" endIcon={<ArrowForwardRoundedIcon fontSize="small" />}>
                  View all
                </Button>
              </Stack>
              {recordings.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Recordings you save during a meeting will show up here.
                </Typography>
              ) : (
                <Stack spacing={1}>
                  {recordings.slice(0, 3).map((recording) => (
                    <Stack key={recording.id} direction="row" spacing={1.25} alignItems="center">
                      <VideoLibraryRoundedIcon fontSize="small" sx={{ color: "secondary.main" }} />
                      <Typography variant="body2" sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {recording.title}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              )}
            </Paper>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
}

export default DashboardPage;
