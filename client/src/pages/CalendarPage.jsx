import { useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import EventRoundedIcon from "@mui/icons-material/EventRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import ScheduleRoundedIcon from "@mui/icons-material/ScheduleRounded";
import TagRoundedIcon from "@mui/icons-material/TagRounded";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import PageHeader from "../components/PageHeader";
import { formatDateTime, formatTimeLabel } from "../utils/format";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function isSameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function buildMonthGrid(monthDate) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const startOffset = firstOfMonth.getDay();
  const gridStart = new Date(year, month, 1 - startOffset);

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    return date;
  });
}

function CalendarPage() {
  const { history } = useSelector((state) => state.meetings);
  const navigate = useNavigate();
  const today = new Date();
  const [monthCursor, setMonthCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(today);
  const [detailMeeting, setDetailMeeting] = useState(null);

  const meetingsByDay = useMemo(() => {
    const map = new Map();
    history
      .filter((item) => item.startTime)
      .forEach((item) => {
        const key = new Date(item.startTime).toDateString();
        const list = map.get(key) || [];
        list.push(item);
        map.set(key, list);
      });
    return map;
  }, [history]);

  const gridDays = useMemo(() => buildMonthGrid(monthCursor), [monthCursor]);
  const selectedMeetings = meetingsByDay.get(selectedDate.toDateString()) || [];

  const goToMonth = (offset) => {
    setMonthCursor((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  };

  return (
    <Box>
      <PageHeader title="Calendar" subtitle="See every scheduled meeting laid out across the month." />

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper elevation={0} sx={{ p: { xs: 1.5, md: 2.5 }, borderRadius: 4, border: "1px solid rgba(255,255,255,0.08)", bgcolor: "background.paper" }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="h6">
                {monthCursor.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
              </Typography>
              <Stack direction="row" spacing={0.5} alignItems="center">
                <IconButton size="small" onClick={() => goToMonth(-1)}>
                  <ChevronLeftRoundedIcon />
                </IconButton>
                <Button size="small" onClick={() => { setMonthCursor(new Date(today.getFullYear(), today.getMonth(), 1)); setSelectedDate(today); }}>
                  Today
                </Button>
                <IconButton size="small" onClick={() => goToMonth(1)}>
                  <ChevronRightRoundedIcon />
                </IconButton>
              </Stack>
            </Stack>

            <Grid container spacing={0.75} sx={{ mb: 0.75 }}>
              {WEEKDAYS.map((day) => (
                <Grid key={day} size={{ xs: 12 / 7 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block", textAlign: "center", fontWeight: 700 }}>
                    {day}
                  </Typography>
                </Grid>
              ))}
            </Grid>

            <Grid container spacing={0.75}>
              {gridDays.map((day) => {
                const inMonth = day.getMonth() === monthCursor.getMonth();
                const isToday = isSameDay(day, today);
                const isSelected = isSameDay(day, selectedDate);
                const dayMeetings = meetingsByDay.get(day.toDateString()) || [];

                return (
                  <Grid key={day.toISOString()} size={{ xs: 12 / 7 }}>
                    <Box
                      onClick={() => setSelectedDate(day)}
                      sx={{
                        cursor: "pointer",
                        borderRadius: 0,
                        minHeight: { xs: 52, sm: 76 },
                        p: 0.75,
                        opacity: inMonth ? 1 : 0.35,
                        border: isSelected ? "2px solid #6366F1" : "1px solid rgba(255,255,255,0.06)",
                        bgcolor: isToday ? "rgba(99,102,241,0.12)" : "rgba(255,255,255,0.02)",
                        "&:hover": { borderColor: "rgba(99,102,241,0.5)" },
                      }}
                    >
                      <Typography variant="caption" sx={{ fontWeight: isToday ? 800 : 500 }}>
                        {day.getDate()}
                      </Typography>
                      <Stack spacing={0.25} sx={{ mt: 0.5, display: { xs: "none", sm: "flex" } }}>
                        {dayMeetings.slice(0, 2).map((meeting) => (
                          <Box
                            key={meeting.roomId}
                            onClick={(event) => {
                              event.stopPropagation();
                              setDetailMeeting(meeting);
                            }}
                            sx={{
                              fontSize: 10,
                              px: 0.5,
                              py: 0.25,
                              borderRadius: 1,
                              cursor: "pointer",
                              bgcolor: meeting.role === "host" ? "rgba(99,102,241,0.3)" : "rgba(139,92,246,0.3)",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                              "&:hover": { bgcolor: meeting.role === "host" ? "rgba(99,102,241,0.5)" : "rgba(139,92,246,0.5)" },
                            }}
                          >
                            {meeting.title}
                          </Box>
                        ))}
                        {dayMeetings.length > 2 ? (
                          <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10 }}>
                            +{dayMeetings.length - 2} more
                          </Typography>
                        ) : null}
                      </Stack>
                      {dayMeetings.length > 0 ? (
                        <Box sx={{ display: { xs: "block", sm: "none" }, width: 6, height: 6, borderRadius: "50%", bgcolor: "primary.main", mt: 0.5 }} />
                      ) : null}
                    </Box>
                  </Grid>
                );
              })}
            </Grid>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Paper elevation={0} sx={{ p: 2.25, borderRadius: 4, border: "1px solid rgba(255,255,255,0.08)", bgcolor: "background.paper", height: "100%" }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
              <EventRoundedIcon color="secondary" fontSize="small" />
              <Typography variant="h6">
                {selectedDate.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}
              </Typography>
            </Stack>

            {selectedMeetings.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No meetings scheduled on this day.
              </Typography>
            ) : (
              <Stack spacing={1.25}>
                {selectedMeetings.map((meeting) => (
                  <Stack
                    key={meeting.roomId}
                    spacing={0.75}
                    onClick={() => setDetailMeeting(meeting)}
                    sx={{
                      p: 1.5,
                      borderRadius: 3,
                      cursor: "pointer",
                      border: "1px solid rgba(255,255,255,0.08)",
                      bgcolor: "rgba(255,255,255,0.03)",
                      "&:hover": { borderColor: "rgba(99,102,241,0.5)" },
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {meeting.title}
                      </Typography>
                      <Chip size="small" label={meeting.role === "host" ? "Hosting" : "Invited"} color={meeting.role === "host" ? "primary" : "secondary"} />
                    </Stack>
                    <Typography variant="caption" color="text.secondary">
                      {formatTimeLabel(meeting.startTime)} - {formatTimeLabel(meeting.endTime)}
                    </Typography>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={(event) => {
                        event.stopPropagation();
                        navigate(`/room/${meeting.roomId}`);
                      }}
                    >
                      Join room
                    </Button>
                  </Stack>
                ))}
              </Stack>
            )}
          </Paper>
        </Grid>
      </Grid>

      <Dialog open={Boolean(detailMeeting)} onClose={() => setDetailMeeting(null)} maxWidth="xs" fullWidth>
        {detailMeeting ? (
          <>
            <DialogTitle sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 1 }}>
              <Stack spacing={0.5}>
                <Typography variant="h6" sx={{ fontSize: 18 }}>
                  {detailMeeting.title || "Untitled meeting"}
                </Typography>
                <Chip
                  size="small"
                  label={detailMeeting.role === "host" ? "Hosting" : "Invited"}
                  color={detailMeeting.role === "host" ? "primary" : "secondary"}
                  sx={{ alignSelf: "flex-start" }}
                />
              </Stack>
              <IconButton size="small" onClick={() => setDetailMeeting(null)}>
                <CloseRoundedIcon fontSize="small" />
              </IconButton>
            </DialogTitle>
            <DialogContent>
              <Stack spacing={1.5}>
                <Stack direction="row" spacing={1.25} alignItems="center">
                  <ScheduleRoundedIcon fontSize="small" sx={{ color: "text.secondary" }} />
                  <Typography variant="body2">
                    {formatDateTime(detailMeeting.startTime)} - {formatTimeLabel(detailMeeting.endTime)}
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={1.25} alignItems="center">
                  <PersonRoundedIcon fontSize="small" sx={{ color: "text.secondary" }} />
                  <Typography variant="body2">Hosted by {detailMeeting.createdByName || "Unknown"}</Typography>
                </Stack>
                <Stack direction="row" spacing={1.25} alignItems="center">
                  <TagRoundedIcon fontSize="small" sx={{ color: "text.secondary" }} />
                  <Typography variant="body2" sx={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                    {detailMeeting.roomId}
                  </Typography>
                </Stack>
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button onClick={() => setDetailMeeting(null)}>Close</Button>
              <Button
                variant="contained"
                onClick={() => {
                  const roomId = detailMeeting.roomId;
                  setDetailMeeting(null);
                  navigate(`/room/${roomId}`);
                }}
              >
                Join room
              </Button>
            </DialogActions>
          </>
        ) : null}
      </Dialog>
    </Box>
  );
}

export default CalendarPage;
