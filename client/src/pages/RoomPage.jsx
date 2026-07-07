import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Avatar,
  AvatarGroup,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  InputAdornment,
  InputBase,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Menu,
  MenuItem,
  Popover,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import CallEndRoundedIcon from "@mui/icons-material/CallEndRounded";
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import ContentCopyRoundedIcon from "@mui/icons-material/ContentCopyRounded";
import EmojiEmotionsRoundedIcon from "@mui/icons-material/EmojiEmotionsRounded";
import GridViewRoundedIcon from "@mui/icons-material/GridViewRounded";
import MicOffRoundedIcon from "@mui/icons-material/MicOffRounded";
import MicRoundedIcon from "@mui/icons-material/MicRounded";
import MoreHorizRoundedIcon from "@mui/icons-material/MoreHorizRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import RadioButtonCheckedRoundedIcon from "@mui/icons-material/RadioButtonCheckedRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import StopScreenShareRoundedIcon from "@mui/icons-material/StopScreenShareRounded";
import ScreenShareRoundedIcon from "@mui/icons-material/ScreenShareRounded";
import ViewCarouselRoundedIcon from "@mui/icons-material/ViewCarouselRounded";
import VideocamOffRoundedIcon from "@mui/icons-material/VideocamOffRounded";
import VideocamRoundedIcon from "@mui/icons-material/VideocamRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import { Peer } from "peerjs";
import { io } from "socket.io-client";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { getMeetingRequest } from "../api/authApi";
import Logo from "../components/Logo";
import VideoTile from "../components/meeting/VideoTile";
import { addRecording, upsertMeetingRecord } from "../features/meetings/meetingsSlice";
import { formatDateTime, getInitials } from "../utils/format";

const REACTION_EMOJIS = ["👍", "❤️", "😂", "🎉", "👏"];

function formatElapsed(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value) => String(value).padStart(2, "0");
  return hours > 0 ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
}

function RoomPage() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("sm"));

  const [localStream, setLocalStream] = useState(null);
  const [peerId, setPeerId] = useState("");
  const [participants, setParticipants] = useState([]);
  const [participantStreams, setParticipantStreams] = useState({});
  const [isMicEnabled, setIsMicEnabled] = useState(true);
  const [isCameraEnabled, setIsCameraEnabled] = useState(true);
  const [permissionError, setPermissionError] = useState("");
  const [isParticipantsOpen, setIsParticipantsOpen] = useState(false);
  const [isLeaveDialogOpen, setIsLeaveDialogOpen] = useState(false);
  const [sidePanelMode, setSidePanelMode] = useState("participants");
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [meeting, setMeeting] = useState(null);
  const [meetingError, setMeetingError] = useState("");
  const [isVerifyingMeeting, setIsVerifyingMeeting] = useState(true);
  const [layoutMode, setLayoutMode] = useState("grid");
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [participantSearch, setParticipantSearch] = useState("");
  const [selfReaction, setSelfReaction] = useState(null);
  const [reactionAnchorEl, setReactionAnchorEl] = useState(null);
  const [moreMenuAnchorEl, setMoreMenuAnchorEl] = useState(null);
  const [mobileMoreAnchorEl, setMobileMoreAnchorEl] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const socketRef = useRef(null);
  const peerRef = useRef(null);
  const localStreamRef = useRef(null);
  const callsRef = useRef({});
  const leavingRef = useRef(false);
  const mediaRecorderRef = useRef(null);
  const recordingStreamRef = useRef(null);
  const screenStreamRef = useRef(null);
  const reactionTimeoutRef = useRef(null);

  const defaultServerUrl = window.location.port === "5173" ? "http://localhost:3030" : window.location.origin;
  const rawServerUrl = import.meta.env.VITE_SERVER_URL || defaultServerUrl;
  const serverUrl = new URL(rawServerUrl);
  const meetingName = user?.name || "Guest User";

  useEffect(() => {
    let mounted = true;

    const setupMeeting = async () => {
      try {
        setIsVerifyingMeeting(true);
        setMeetingError("");
        const meetingResponse = await getMeetingRequest(roomId);

        if (!mounted) {
          return;
        }

        setMeeting(meetingResponse.data.meeting);
        setIsVerifyingMeeting(false);

        dispatch(
          upsertMeetingRecord({
            roomId,
            title: meetingResponse.data.meeting?.title,
            startTime: meetingResponse.data.meeting?.startTime,
            endTime: meetingResponse.data.meeting?.endTime,
            createdByName: meetingResponse.data.meeting?.createdBy?.name,
            role: meetingResponse.data.meeting?.createdBy?.name === user?.name ? "host" : "guest",
            joinedAt: new Date().toISOString(),
          })
        );

        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

        if (!mounted) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        localStreamRef.current = stream;
        setLocalStream(stream);
        setIsMicEnabled(Boolean(stream.getAudioTracks()[0]?.enabled));
        setIsCameraEnabled(Boolean(stream.getVideoTracks()[0]?.enabled));

        const socket = io(serverUrl.origin, {
          path: "/socket.io",
          transports: ["polling"],
          upgrade: false,
        });

        const peer = new Peer(undefined, {
          host: serverUrl.hostname,
          port: serverUrl.port ? Number(serverUrl.port) : serverUrl.protocol === "https:" ? 443 : 80,
          secure: serverUrl.protocol === "https:",
          path: "/peerjs",
        });

        socketRef.current = socket;
        peerRef.current = peer;

        const removeCall = (remotePeerId) => {
          setParticipantStreams((current) => {
            const next = { ...current };
            delete next[remotePeerId];
            return next;
          });
          delete callsRef.current[remotePeerId];
        };

        const trackCall = (remotePeerId, call) => {
          callsRef.current[remotePeerId] = call;

          call.on("stream", (remoteStream) => {
            setParticipantStreams((current) => ({
              ...current,
              [remotePeerId]: remoteStream,
            }));
          });

          call.on("close", () => {
            removeCall(remotePeerId);
          });

          call.on("error", () => {
            removeCall(remotePeerId);
          });
        };

        const callRemotePeer = (remotePeerId) => {
          if (!remotePeerId || remotePeerId === peer.id || callsRef.current[remotePeerId]) {
            return;
          }

          const call = peer.call(remotePeerId, stream);
          if (!call) {
            return;
          }

          trackCall(remotePeerId, call);
        };

        const callMissingRemotePeers = (nextParticipants) => {
          if (!peer.id) {
            return;
          }

          nextParticipants.forEach((participant) => {
            if (peer.id > participant.id) {
              callRemotePeer(participant.id);
            }
          });
        };

        peer.on("open", (openedPeerId) => {
          if (!mounted) {
            return;
          }

          setPeerId(openedPeerId);
          socket.emit("join-room", roomId, openedPeerId, meetingName);
        });

        peer.on("call", (call) => {
          call.answer(stream);
          trackCall(call.peer, call);
        });

        socket.on("user-disconnected", (remotePeerId) => {
          callsRef.current[remotePeerId]?.close();
          removeCall(remotePeerId);
        });

        socket.on("meeting-invalid", (payload) => {
          setMeetingError(payload?.message || "Meeting ID is not valid.");
        });

        socket.on("participants", (nextParticipants) => {
          if (!mounted) {
            return;
          }

          setParticipants(nextParticipants);
          setMeeting((currentMeeting) =>
            currentMeeting
              ? {
                  ...currentMeeting,
                  liveParticipantCount: nextParticipants.length,
                  participantCount: Math.max(currentMeeting.participantCount || 0, nextParticipants.length),
                }
              : currentMeeting
          );
          callMissingRemotePeers(nextParticipants);
        });

        socket.on("message", (message, senderPeerId, senderName) => {
          if (!mounted) {
            return;
          }

          setMessages((current) => [
            ...current,
            {
              id: `${Date.now()}-${Math.random()}`,
              senderPeerId,
              senderName,
              text: message,
              isSelf: senderPeerId === peerRef.current?.id || senderName === meetingName,
            },
          ]);
        });
      } catch (_error) {
        if (!mounted) {
          return;
        }

        setIsVerifyingMeeting(false);
        setMeetingError(_error.response?.data?.message || "");
        if (!_error.response) {
          setPermissionError("Camera or microphone access was blocked. Allow permissions to join the meeting room.");
        }
      }
    };

    setupMeeting();

    return () => {
      mounted = false;
      leavingRef.current = true;

      Object.values(callsRef.current).forEach((call) => call.close());
      callsRef.current = {};
      mediaRecorderRef.current?.stop?.();
      recordingStreamRef.current?.getTracks().forEach((track) => track.stop());
      screenStreamRef.current?.getTracks().forEach((track) => track.stop());
      clearTimeout(reactionTimeoutRef.current);
      socketRef.current?.disconnect();
      peerRef.current?.destroy();
      localStreamRef.current?.getTracks().forEach((track) => track.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meetingName, roomId, serverUrl.hostname, serverUrl.origin, serverUrl.port, serverUrl.protocol]);

  useEffect(() => {
    const handlePopState = () => {
      if (leavingRef.current) {
        return;
      }

      window.history.pushState({ roomGuard: true }, "", window.location.href);
      setIsLeaveDialogOpen(true);
    };

    const handleBeforeUnload = (event) => {
      if (leavingRef.current) {
        return;
      }

      event.preventDefault();
      event.returnValue = "";
    };

    window.history.pushState({ roomGuard: true }, "", window.location.href);
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedSeconds((current) => current + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const enrichedParticipants = useMemo(() => {
    const mappedParticipants = participants.map((participant) => ({
      id: participant.id,
      name: participant.name,
      audioEnabled: participant.id === peerId ? isMicEnabled : participant.audio !== false,
      videoEnabled: participant.id === peerId ? isCameraEnabled : participant.video !== false,
      isSelf: participant.id === peerId,
      stream: participant.id === peerId ? localStream : participantStreams[participant.id] || null,
    }));

    const hasSelfParticipant = mappedParticipants.some((participant) => participant.id === peerId);

    if (localStream && (!peerId || !hasSelfParticipant)) {
      mappedParticipants.unshift({
        id: peerId || "local-preview",
        name: meetingName,
        audioEnabled: isMicEnabled,
        videoEnabled: isCameraEnabled,
        isSelf: true,
        stream: localStream,
      });
    }

    return mappedParticipants;
  }, [isCameraEnabled, isMicEnabled, localStream, meetingName, participantStreams, participants, peerId]);

  const filteredParticipants = useMemo(() => {
    if (!participantSearch.trim()) {
      return enrichedParticipants;
    }
    const query = participantSearch.trim().toLowerCase();
    return enrichedParticipants.filter((participant) => participant.name.toLowerCase().includes(query));
  }, [enrichedParticipants, participantSearch]);

  const participantCount = Math.max(enrichedParticipants.length, 1);
  const smallGridColumns = Math.min(participantCount, 2);
  const mediumGridColumns = Math.min(participantCount, 3);
  const largeGridColumns = Math.min(participantCount, 4);
  const storedParticipantCount = meeting?.participantCount || 0;

  const speakerParticipant = enrichedParticipants.find((participant) => !participant.isSelf) || enrichedParticipants[0];
  const thumbnailParticipants = enrichedParticipants.filter((participant) => participant.id !== speakerParticipant?.id);

  const handleToggleMic = () => {
    const audioTrack = localStreamRef.current?.getAudioTracks()[0];

    if (!audioTrack) {
      return;
    }

    if (audioTrack.enabled) {
      audioTrack.enabled = false;
      socketRef.current?.emit("mute-mic");
      setIsMicEnabled(false);
    } else {
      audioTrack.enabled = true;
      socketRef.current?.emit("unmute-mic");
      setIsMicEnabled(true);
    }
  };

  const handleToggleCamera = () => {
    const videoTrack = localStreamRef.current?.getVideoTracks()[0];

    if (!videoTrack) {
      return;
    }

    if (videoTrack.enabled) {
      videoTrack.enabled = false;
      socketRef.current?.emit("stop-video");
      setIsCameraEnabled(false);
    } else {
      videoTrack.enabled = true;
      socketRef.current?.emit("play-video");
      setIsCameraEnabled(true);
    }
  };

  const handleCopyRoomId = async () => {
    await navigator.clipboard.writeText(roomId);
    setMoreMenuAnchorEl(null);
    setMobileMoreAnchorEl(null);
  };

  const handleOpenParticipants = () => {
    setSidePanelMode("participants");
    setIsParticipantsOpen(true);
  };

  const handleOpenChat = () => {
    setSidePanelMode("chat");
    setIsParticipantsOpen(true);
  };

  const handleSendMessage = () => {
    const trimmedMessage = chatInput.trim();

    if (!trimmedMessage) {
      return;
    }

    socketRef.current?.emit("message", trimmedMessage);
    setChatInput("");
  };

  const handleToggleRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop?.();
      return;
    }

    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });

      const chunks = [];
      const mediaRecorder = new MediaRecorder(displayStream);
      recordingStreamRef.current = displayStream;
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        const filename = `meeting-${roomId}.webm`;
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = filename;
        anchor.click();
        URL.revokeObjectURL(url);
        recordingStreamRef.current?.getTracks().forEach((track) => track.stop());
        recordingStreamRef.current = null;
        mediaRecorderRef.current = null;
        setIsRecording(false);

        dispatch(
          addRecording({
            id: `${Date.now()}`,
            title: meeting?.title || "Meeting recording",
            roomId,
            filename,
            createdAt: new Date().toISOString(),
          })
        );
      };

      displayStream.getVideoTracks()[0].onended = () => {
        mediaRecorder.stop();
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (_error) {
      setIsRecording(false);
    }
  };

  const restoreCameraTrack = () => {
    const cameraTrack = localStreamRef.current?.getVideoTracks()[0];

    if (cameraTrack) {
      Object.values(callsRef.current).forEach((call) => {
        const sender = call.peerConnection?.getSenders?.().find((item) => item.track && item.track.kind === "video");
        sender?.replaceTrack(cameraTrack);
      });
    }
  };

  const handleToggleScreenShare = async () => {
    if (isScreenSharing) {
      screenStreamRef.current?.getTracks().forEach((track) => track.stop());
      screenStreamRef.current = null;
      restoreCameraTrack();
      setIsScreenSharing(false);
      return;
    }

    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      screenStreamRef.current = screenStream;
      const screenTrack = screenStream.getVideoTracks()[0];

      Object.values(callsRef.current).forEach((call) => {
        const sender = call.peerConnection?.getSenders?.().find((item) => item.track && item.track.kind === "video");
        sender?.replaceTrack(screenTrack);
      });

      screenTrack.onended = () => {
        screenStreamRef.current = null;
        restoreCameraTrack();
        setIsScreenSharing(false);
      };

      setIsScreenSharing(true);
    } catch (_error) {
      setIsScreenSharing(false);
    }
  };

  const handleSendReaction = (emoji) => {
    clearTimeout(reactionTimeoutRef.current);
    setSelfReaction(emoji);
    setReactionAnchorEl(null);
    reactionTimeoutRef.current = setTimeout(() => setSelfReaction(null), 1400);
  };

  const handleLeaveMeeting = () => {
    leavingRef.current = true;
    setIsLeaveDialogOpen(false);
    navigate("/", { replace: true });
  };

  if (isVerifyingMeeting) {
    return (
      <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", bgcolor: "#0b1220", color: "white" }}>
        <Stack spacing={2} alignItems="center">
          <CircularProgress color="secondary" />
          <Typography variant="h6">Verifying meeting ID</Typography>
        </Stack>
      </Box>
    );
  }

  if (meetingError && !localStream) {
    return (
      <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", p: 2, bgcolor: "#0b1220" }}>
        <Stack spacing={2} sx={{ width: "min(520px, 100%)" }}>
          <Alert severity="error" sx={{ borderRadius: 3 }}>
            {meetingError || "Meeting ID is not valid."}
          </Alert>
          <Button variant="contained" onClick={() => navigate("/", { replace: true })}>
            Back to home
          </Button>
        </Stack>
      </Box>
    );
  }

  const renderVideoArea = () => {
    if (layoutMode === "speaker" && speakerParticipant) {
      return (
        <Stack direction={{ xs: "column", md: "row" }} spacing={1.25} sx={{ flex: 1, minHeight: 0 }}>
          <Box sx={{ flex: 1, minHeight: 0 }}>
            <VideoTile
              participant={speakerParticipant}
              isPresenting={isScreenSharing && speakerParticipant.isSelf}
              reaction={speakerParticipant.isSelf ? selfReaction : null}
              highlight
            />
          </Box>
          {thumbnailParticipants.length > 0 ? (
            <Stack
              direction={{ xs: "row", md: "column" }}
              spacing={1}
              sx={{
                width: { xs: "100%", md: 168 },
                height: { xs: 108, md: "100%" },
                flexShrink: 0,
                overflow: "auto",
              }}
            >
              {thumbnailParticipants.map((participant) => (
                <Box key={participant.id} sx={{ minWidth: { xs: 148, md: "auto" }, height: { xs: "100%", md: 118 }, flexShrink: 0 }}>
                  <VideoTile
                    participant={participant}
                    isPresenting={isScreenSharing && participant.isSelf}
                    reaction={participant.isSelf ? selfReaction : null}
                  />
                </Box>
              ))}
            </Stack>
          ) : null}
        </Stack>
      );
    }

    return (
      <Box sx={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
        <Box
          sx={{
            height: "100%",
            minHeight: 0,
            display: "grid",
            gap: 1.25,
            gridTemplateColumns: {
              xs: "repeat(1, minmax(0, 1fr))",
              sm: `repeat(${smallGridColumns}, minmax(0, 1fr))`,
              md: `repeat(${mediumGridColumns}, minmax(0, 1fr))`,
              xl: `repeat(${largeGridColumns}, minmax(0, 1fr))`,
            },
            gridAutoRows: "minmax(150px, 1fr)",
            alignItems: "stretch",
            alignContent: "stretch",
            overflow: "auto",
          }}
        >
          {enrichedParticipants.map((participant) => (
            <Box key={participant.id} sx={{ minHeight: 0 }}>
              <VideoTile
                participant={participant}
                isPresenting={isScreenSharing && participant.isSelf}
                reaction={participant.isSelf ? selfReaction : null}
              />
            </Box>
          ))}
        </Box>
      </Box>
    );
  };

  return (
    <Box
      sx={{
        height: "100dvh",
        p: { xs: 1, md: 1.5 },
        overflow: "hidden",
        background:
          "radial-gradient(circle at top left, rgba(99,102,241,0.16), transparent 20%), radial-gradient(circle at bottom right, rgba(139,92,246,0.14), transparent 22%), linear-gradient(180deg, #080d18 0%, #0f1626 48%, #0b1220 100%)",
      }}
    >
      <Stack spacing={1.25} sx={{ height: "100%", minHeight: 0 }}>
        <Stack
          direction={{ xs: "column", lg: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "stretch", lg: "center" }}
          spacing={1.25}
          sx={{
            px: { xs: 1.25, sm: 1.75 },
            py: 1.1,
            flexShrink: 0,
            borderRadius: 3,
            bgcolor: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
            backdropFilter: "blur(12px)",
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
            <Box sx={{ display: { xs: "none", sm: "block" } }}>
              <Logo size={34} showText={false} />
            </Box>
            <Stack spacing={0.3} sx={{ minWidth: 0 }}>
              <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap">
                <Typography variant="body1" sx={{ fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {meeting?.title || "Meeting Room"}
                </Typography>
                <Chip
                  size="small"
                  label="Live"
                  icon={<RadioButtonCheckedRoundedIcon sx={{ fontSize: 12 }} />}
                  sx={{ bgcolor: "error.main", color: "#fff", height: 22, "& .MuiChip-icon": { color: "#fff" } }}
                />
                <Chip
                  size="small"
                  icon={<AccessTimeRoundedIcon sx={{ fontSize: 14 }} />}
                  label={formatElapsed(elapsedSeconds)}
                  sx={{ bgcolor: "rgba(255,255,255,0.08)", color: "#fff", height: 22 }}
                />
              </Stack>
              <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.6)" }}>
                ID: {roomId} • {enrichedParticipants.length} live / {storedParticipantCount} total
              </Typography>
            </Stack>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center" justifyContent={{ xs: "space-between", lg: "flex-end" }}>
            <Tooltip title="Participants">
              <Stack
                direction="row"
                spacing={0.75}
                alignItems="center"
                onClick={handleOpenParticipants}
                sx={{ cursor: "pointer", px: 1, py: 0.5, borderRadius: 999, bgcolor: "rgba(255,255,255,0.06)" }}
              >
                <AvatarGroup max={4} sx={{ "& .MuiAvatar-root": { width: 24, height: 24, fontSize: 11, border: "2px solid #10131f" } }}>
                  {enrichedParticipants.map((participant) => (
                    <Avatar key={participant.id} sx={{ bgcolor: "primary.main" }}>
                      {getInitials(participant.name)}
                    </Avatar>
                  ))}
                </AvatarGroup>
                <Typography variant="caption" sx={{ color: "#fff", fontWeight: 700, pr: 0.5 }}>
                  {enrichedParticipants.length}
                </Typography>
              </Stack>
            </Tooltip>

            <ToggleButtonGroup
              size="small"
              value={layoutMode}
              exclusive
              onChange={(_event, value) => value && setLayoutMode(value)}
              sx={{
                bgcolor: "rgba(255,255,255,0.06)",
                "& .MuiToggleButton-root": { color: "rgba(255,255,255,0.7)", border: "none", px: 1.25 },
                "& .Mui-selected": { bgcolor: "primary.main !important", color: "#fff !important" },
              }}
            >
              <ToggleButton value="grid" aria-label="Grid view">
                <Tooltip title="Grid view">
                  <GridViewRoundedIcon fontSize="small" />
                </Tooltip>
              </ToggleButton>
              <ToggleButton value="speaker" aria-label="Speaker view">
                <Tooltip title="Speaker view">
                  <ViewCarouselRoundedIcon fontSize="small" />
                </Tooltip>
              </ToggleButton>
            </ToggleButtonGroup>

            <IconButton
              size="small"
              onClick={(event) => setMoreMenuAnchorEl(event.currentTarget)}
              sx={{ color: "#fff", bgcolor: "rgba(255,255,255,0.06)" }}
            >
              <MoreHorizRoundedIcon fontSize="small" />
            </IconButton>
            <Menu anchorEl={moreMenuAnchorEl} open={Boolean(moreMenuAnchorEl)} onClose={() => setMoreMenuAnchorEl(null)}>
              <MenuItem onClick={handleCopyRoomId}>
                <ContentCopyRoundedIcon fontSize="small" sx={{ mr: 1.25 }} /> Copy meeting ID
              </MenuItem>
              <MenuItem
                onClick={() => {
                  setMoreMenuAnchorEl(null);
                  handleOpenChat();
                }}
              >
                <ChatBubbleOutlineRoundedIcon fontSize="small" sx={{ mr: 1.25 }} /> Open chat
              </MenuItem>
            </Menu>
          </Stack>
        </Stack>

        {permissionError ? (
          <Alert severity="error" sx={{ borderRadius: 3 }}>
            {permissionError}
          </Alert>
        ) : null}

        {meetingError ? (
          <Alert severity="error" sx={{ borderRadius: 3 }}>
            {meetingError}
          </Alert>
        ) : null}

        {isScreenSharing ? (
          <Alert
            severity="info"
            icon={<ScreenShareRoundedIcon fontSize="small" />}
            sx={{ borderRadius: 3, bgcolor: "rgba(99,102,241,0.16)", color: "#fff" }}
            action={
              <Button size="small" color="inherit" onClick={handleToggleScreenShare}>
                Stop presenting
              </Button>
            }
          >
            You are presenting your screen to everyone in this meeting.
          </Alert>
        ) : null}

        {renderVideoArea()}

        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          spacing={1}
          sx={{
            px: { xs: 1, sm: 1.5 },
            py: 1,
            flexShrink: 0,
            borderRadius: 3,
            bgcolor: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
            backdropFilter: "blur(12px)",
            overflowX: "auto",
          }}
        >
          <Stack direction="row" spacing={{ xs: 0.5, sm: 1 }} alignItems="center">
            <ControlButton
              active={isMicEnabled}
              activeColor="secondary"
              icon={isMicEnabled ? MicRoundedIcon : MicOffRoundedIcon}
              label="Mic"
              onClick={handleToggleMic}
            />
            <ControlButton
              active={isCameraEnabled}
              activeColor="primary"
              icon={isCameraEnabled ? VideocamRoundedIcon : VideocamOffRoundedIcon}
              label="Camera"
              onClick={handleToggleCamera}
            />

            {isDesktop ? (
              <>
                <ControlButton
                  active={isScreenSharing}
                  activeColor="secondary"
                  icon={isScreenSharing ? StopScreenShareRoundedIcon : ScreenShareRoundedIcon}
                  label="Screen"
                  onClick={handleToggleScreenShare}
                />
                <ControlButton
                  active={isRecording}
                  activeColor="error"
                  icon={RadioButtonCheckedRoundedIcon}
                  label={isRecording ? "Stop rec" : "Record"}
                  onClick={handleToggleRecording}
                />
                <ControlButton icon={PeopleAltRoundedIcon} label="Participants" badge={enrichedParticipants.length} onClick={handleOpenParticipants} />
              </>
            ) : null}

            <ControlButton icon={ChatBubbleOutlineRoundedIcon} label="Chat" badge={messages.length || undefined} onClick={handleOpenChat} />

            {isDesktop ? (
              <ControlButton icon={EmojiEmotionsRoundedIcon} label="Reactions" onClick={(event) => setReactionAnchorEl(event.currentTarget)} />
            ) : null}

            <ControlButton
              icon={MoreHorizRoundedIcon}
              label="More"
              onClick={(event) => (isDesktop ? setMoreMenuAnchorEl(event.currentTarget) : setMobileMoreAnchorEl(event.currentTarget))}
            />

            <Menu anchorEl={mobileMoreAnchorEl} open={Boolean(mobileMoreAnchorEl)} onClose={() => setMobileMoreAnchorEl(null)}>
              <MenuItem
                onClick={() => {
                  setMobileMoreAnchorEl(null);
                  handleToggleScreenShare();
                }}
              >
                {isScreenSharing ? <StopScreenShareRoundedIcon fontSize="small" sx={{ mr: 1.25 }} /> : <ScreenShareRoundedIcon fontSize="small" sx={{ mr: 1.25 }} />}
                {isScreenSharing ? "Stop screen share" : "Share screen"}
              </MenuItem>
              <MenuItem
                onClick={() => {
                  setMobileMoreAnchorEl(null);
                  handleToggleRecording();
                }}
              >
                <RadioButtonCheckedRoundedIcon fontSize="small" sx={{ mr: 1.25 }} /> {isRecording ? "Stop recording" : "Start recording"}
              </MenuItem>
              <MenuItem
                onClick={() => {
                  setMobileMoreAnchorEl(null);
                  handleOpenParticipants();
                }}
              >
                <PeopleAltRoundedIcon fontSize="small" sx={{ mr: 1.25 }} /> Participants ({enrichedParticipants.length})
              </MenuItem>
              <MenuItem
                onClick={(event) => {
                  setMobileMoreAnchorEl(null);
                  setReactionAnchorEl(event.currentTarget);
                }}
              >
                <EmojiEmotionsRoundedIcon fontSize="small" sx={{ mr: 1.25 }} /> Send reaction
              </MenuItem>
              <MenuItem onClick={handleCopyRoomId}>
                <ContentCopyRoundedIcon fontSize="small" sx={{ mr: 1.25 }} /> Copy meeting ID
              </MenuItem>
            </Menu>

            <Popover
              open={Boolean(reactionAnchorEl)}
              anchorEl={reactionAnchorEl}
              onClose={() => setReactionAnchorEl(null)}
              anchorOrigin={{ vertical: "top", horizontal: "center" }}
              transformOrigin={{ vertical: "bottom", horizontal: "center" }}
            >
              <Stack direction="row" spacing={0.5} sx={{ p: 1 }}>
                {REACTION_EMOJIS.map((emoji) => (
                  <IconButton key={emoji} onClick={() => handleSendReaction(emoji)} sx={{ fontSize: 22 }}>
                    {emoji}
                  </IconButton>
                ))}
              </Stack>
            </Popover>
          </Stack>

          <Button
            variant="contained"
            color="error"
            startIcon={<CallEndRoundedIcon />}
            onClick={() => setIsLeaveDialogOpen(true)}
            size="small"
            sx={{ minHeight: 40, px: { xs: 1.5, sm: 2.5 }, flexShrink: 0 }}
          >
            <Box sx={{ display: { xs: "none", sm: "inline" } }}>Leave meeting</Box>
          </Button>
        </Stack>
      </Stack>

      <Drawer anchor="right" open={isParticipantsOpen} onClose={() => setIsParticipantsOpen(false)}>
        <Box sx={{ width: { xs: 300, sm: 380 }, height: "100%", p: 2, bgcolor: "background.paper" }}>
          <Stack spacing={2} sx={{ height: "100%" }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Stack direction="row" spacing={1}>
                <Button size="small" variant={sidePanelMode === "participants" ? "contained" : "outlined"} onClick={() => setSidePanelMode("participants")}>
                  Participants
                </Button>
                <Button size="small" variant={sidePanelMode === "chat" ? "contained" : "outlined"} onClick={() => setSidePanelMode("chat")}>
                  Chat
                </Button>
              </Stack>
              <Chip label={sidePanelMode === "participants" ? `${enrichedParticipants.length} live` : `${messages.length} msgs`} color="secondary" size="small" />
            </Stack>

            <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
              <Stack spacing={0.5}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  {meeting?.title || "Meeting details"}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Created by {meeting?.createdBy?.name || "Unknown"}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {formatDateTime(meeting?.startTime)} to {formatDateTime(meeting?.endTime)}
                </Typography>
              </Stack>
            </Box>

            <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />

            {sidePanelMode === "participants" ? (
              <Stack spacing={1.5} sx={{ minHeight: 0, flex: 1 }}>
                <TextField
                  size="small"
                  placeholder="Search participants..."
                  value={participantSearch}
                  onChange={(event) => setParticipantSearch(event.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchRoundedIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />
                <List disablePadding sx={{ overflowY: "auto" }}>
                  {filteredParticipants.map((participant) => (
                    <ListItem
                      key={participant.id}
                      sx={{ mb: 1, borderRadius: 3, bgcolor: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
                    >
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: participant.videoEnabled ? "secondary.main" : "primary.main" }}>{getInitials(participant.name)}</Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Stack direction="row" spacing={0.75} alignItems="center">
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                              {participant.name}
                              {participant.isSelf ? " (You)" : ""}
                            </Typography>
                            {meeting?.createdBy?.name === participant.name ? <Chip size="small" label="Host" color="primary" sx={{ height: 18, fontSize: 10 }} /> : null}
                          </Stack>
                        }
                        secondary={`${participant.audioEnabled ? "Mic on" : "Muted"} • ${participant.videoEnabled ? "Camera on" : "Camera off"}`}
                      />
                    </ListItem>
                  ))}
                </List>
                <Button variant="outlined" startIcon={<PeopleAltRoundedIcon />} onClick={handleCopyRoomId}>
                  Invite people
                </Button>
              </Stack>
            ) : (
              <Stack spacing={1.5} sx={{ minHeight: 0, flex: 1 }}>
                <Stack spacing={1} sx={{ flex: 1, overflowY: "auto", pr: 0.5 }}>
                  {messages.length === 0 ? (
                    <Alert severity="info" sx={{ borderRadius: 3 }}>
                      Chat is ready. Send a message to everyone in this room.
                    </Alert>
                  ) : (
                    messages.map((message) => (
                      <Box
                        key={message.id}
                        sx={{
                          alignSelf: message.isSelf ? "flex-end" : "flex-start",
                          maxWidth: "85%",
                          p: 1.25,
                          borderRadius: 3,
                          bgcolor: message.isSelf ? "rgba(99,102,241,0.18)" : "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(255,255,255,0.08)",
                        }}
                      >
                        <Typography variant="caption" sx={{ fontWeight: 700, color: "text.secondary" }}>
                          {message.senderName}
                        </Typography>
                        <Typography variant="body2">{message.text}</Typography>
                      </Box>
                    ))
                  )}
                </Stack>
                <Stack direction="row" spacing={1} sx={{ p: 1, borderRadius: 3, bgcolor: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <InputBase
                    value={chatInput}
                    onChange={(event) => setChatInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder="Type a message"
                    sx={{ flex: 1, color: "text.primary" }}
                  />
                  <IconButton color="primary" onClick={handleSendMessage}>
                    <SendRoundedIcon />
                  </IconButton>
                </Stack>
              </Stack>
            )}
          </Stack>
        </Box>
      </Drawer>

      <Dialog open={isLeaveDialogOpen} onClose={() => setIsLeaveDialogOpen(false)}>
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <WarningAmberRoundedIcon color="warning" />
          Exit meeting room?
        </DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ borderRadius: 3 }}>
            If you go back now, your camera and microphone session will end and you will leave this room.
          </Alert>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setIsLeaveDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleLeaveMeeting}>
            Exit meeting
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function ControlButton({ icon: Icon, label, onClick, active, activeColor = "primary", badge }) {
  return (
    <Stack alignItems="center" spacing={0.4}>
      <Box sx={{ position: "relative" }}>
        <IconButton
          onClick={onClick}
          sx={{
            width: { xs: 40, sm: 44 },
            height: { xs: 40, sm: 44 },
            color: active === false ? "#fff" : active ? "#fff" : "rgba(255,255,255,0.85)",
            bgcolor: active ? `${activeColor}.main` : "rgba(255,255,255,0.08)",
            "&:hover": { bgcolor: active ? `${activeColor}.dark` : "rgba(255,255,255,0.14)" },
          }}
        >
          <Icon fontSize="small" />
        </IconButton>
        {badge ? (
          <Chip
            label={badge}
            size="small"
            color="secondary"
            sx={{ position: "absolute", top: -6, right: -6, height: 18, fontSize: 10, "& .MuiChip-label": { px: 0.6 } }}
          />
        ) : null}
      </Box>
      <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.6)", display: { xs: "none", sm: "block" }, fontSize: 10 }}>
        {label}
      </Typography>
    </Stack>
  );
}

export default RoomPage;
