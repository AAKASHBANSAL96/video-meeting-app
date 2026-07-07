import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  Typography,
} from "@mui/material";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import VideocamRoundedIcon from "@mui/icons-material/VideocamRounded";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import PageHeader from "../components/PageHeader";
import { logout } from "../features/auth/authSlice";
import { getInitials } from "../utils/format";

const DEVICE_PREFS_KEY = "meetnow-device-prefs";

function loadDevicePrefs() {
  try {
    return JSON.parse(localStorage.getItem(DEVICE_PREFS_KEY)) || {};
  } catch (_error) {
    return {};
  }
}

function SettingsPage() {
  const { user, token } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [cameras, setCameras] = useState([]);
  const [microphones, setMicrophones] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState(() => loadDevicePrefs().cameraId || "");
  const [selectedMic, setSelectedMic] = useState(() => loadDevicePrefs().micId || "");
  const [isPreviewOn, setIsPreviewOn] = useState(false);
  const [deviceError, setDeviceError] = useState("");
  const [joinWithMicOff, setJoinWithMicOff] = useState(() => Boolean(loadDevicePrefs().joinWithMicOff));
  const [joinWithCameraOff, setJoinWithCameraOff] = useState(() => Boolean(loadDevicePrefs().joinWithCameraOff));

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const refreshDeviceList = async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      setCameras(devices.filter((device) => device.kind === "videoinput"));
      setMicrophones(devices.filter((device) => device.kind === "audioinput"));
    } catch (_error) {
      setDeviceError("Unable to read available devices.");
    }
  };

  useEffect(() => {
    refreshDeviceList();
  }, []);

  const persistPrefs = (overrides) => {
    const current = loadDevicePrefs();
    localStorage.setItem(DEVICE_PREFS_KEY, JSON.stringify({ ...current, ...overrides }));
  };

  const handleStartPreview = async () => {
    try {
      setDeviceError("");
      streamRef.current?.getTracks().forEach((track) => track.stop());

      const stream = await navigator.mediaDevices.getUserMedia({
        video: selectedCamera ? { deviceId: { exact: selectedCamera } } : true,
        audio: selectedMic ? { deviceId: { exact: selectedMic } } : true,
      });

      streamRef.current = stream;
      setIsPreviewOn(true);
      await refreshDeviceList();

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (_error) {
      setDeviceError("Camera or microphone access was blocked. Allow permissions to test your devices.");
    }
  };

  const handleStopPreview = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setIsPreviewOn(false);
  };

  const handleCameraChange = (event) => {
    setSelectedCamera(event.target.value);
    persistPrefs({ cameraId: event.target.value });
    if (isPreviewOn) {
      handleStartPreview();
    }
  };

  const handleMicChange = (event) => {
    setSelectedMic(event.target.value);
    persistPrefs({ micId: event.target.value });
    if (isPreviewOn) {
      handleStartPreview();
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <Box>
      <PageHeader title="Settings" subtitle="Manage your account, devices, and meeting preferences." />

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 4, border: "1px solid rgba(255,255,255,0.08)", bgcolor: "background.paper" }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Profile
            </Typography>

            {token && user ? (
              <Stack spacing={2}>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar sx={{ width: 56, height: 56, bgcolor: "primary.main", fontWeight: 700 }}>
                    {getInitials(user.name)}
                  </Avatar>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>{user.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {user.email}
                    </Typography>
                  </Box>
                </Stack>
                <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />
                <Button variant="outlined" color="error" startIcon={<LogoutRoundedIcon />} onClick={handleLogout} sx={{ alignSelf: "flex-start" }}>
                  Logout
                </Button>
              </Stack>
            ) : (
              <Stack spacing={1.5} alignItems="flex-start">
                <Typography variant="body2" color="text.secondary">
                  You're browsing as a guest. Sign in to sync your meeting history across devices.
                </Typography>
                <Button component={Link} to="/login" variant="contained">
                  Login
                </Button>
              </Stack>
            )}
          </Paper>

          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 4, border: "1px solid rgba(255,255,255,0.08)", bgcolor: "background.paper", mt: 2.5 }}>
            <Typography variant="h6" sx={{ mb: 1.5 }}>
              Meeting preferences
            </Typography>
            <Stack spacing={1.5}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="body2">Join meetings with microphone off</Typography>
                <Switch
                  checked={joinWithMicOff}
                  onChange={(event) => {
                    setJoinWithMicOff(event.target.checked);
                    persistPrefs({ joinWithMicOff: event.target.checked });
                  }}
                />
              </Stack>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="body2">Join meetings with camera off</Typography>
                <Switch
                  checked={joinWithCameraOff}
                  onChange={(event) => {
                    setJoinWithCameraOff(event.target.checked);
                    persistPrefs({ joinWithCameraOff: event.target.checked });
                  }}
                />
              </Stack>
            </Stack>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 4, border: "1px solid rgba(255,255,255,0.08)", bgcolor: "background.paper" }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Audio &amp; video devices
            </Typography>

            {deviceError ? (
              <Alert severity="error" sx={{ borderRadius: 2, mb: 2 }}>
                {deviceError}
              </Alert>
            ) : null}

            <Box
              sx={{
                height: 200,
                borderRadius: 3,
                mb: 2,
                overflow: "hidden",
                display: "grid",
                placeItems: "center",
                bgcolor: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              {isPreviewOn ? (
                <Box component="video" ref={videoRef} autoPlay muted playsInline sx={{ width: "100%", height: "100%", objectFit: "cover", transform: "scaleX(-1)" }} />
              ) : (
                <Stack alignItems="center" spacing={1} sx={{ color: "text.secondary" }}>
                  <VideocamRoundedIcon />
                  <Typography variant="caption">Preview is off</Typography>
                </Stack>
              )}
            </Box>

            <Stack spacing={1.5}>
              <FormControl size="small" fullWidth>
                <InputLabel id="camera-select-label">Camera</InputLabel>
                <Select labelId="camera-select-label" label="Camera" value={selectedCamera} onChange={handleCameraChange}>
                  <MenuItem value="">System default</MenuItem>
                  {cameras.map((camera) => (
                    <MenuItem key={camera.deviceId} value={camera.deviceId}>
                      {camera.label || "Camera"}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" fullWidth>
                <InputLabel id="mic-select-label">Microphone</InputLabel>
                <Select labelId="mic-select-label" label="Microphone" value={selectedMic} onChange={handleMicChange}>
                  <MenuItem value="">System default</MenuItem>
                  {microphones.map((mic) => (
                    <MenuItem key={mic.deviceId} value={mic.deviceId}>
                      {mic.label || "Microphone"}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Button variant={isPreviewOn ? "outlined" : "contained"} onClick={isPreviewOn ? handleStopPreview : handleStartPreview}>
                {isPreviewOn ? "Stop preview" : "Test camera & mic"}
              </Button>
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default SettingsPage;
