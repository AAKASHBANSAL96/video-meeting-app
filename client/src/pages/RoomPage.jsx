import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  InputBase,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material";
import CallEndRoundedIcon from "@mui/icons-material/CallEndRounded";
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import ContentCopyRoundedIcon from "@mui/icons-material/ContentCopyRounded";
import MicOffRoundedIcon from "@mui/icons-material/MicOffRounded";
import MicRoundedIcon from "@mui/icons-material/MicRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import PushPinRoundedIcon from "@mui/icons-material/PushPinRounded";
import RadioButtonCheckedRoundedIcon from "@mui/icons-material/RadioButtonCheckedRounded";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import ViewSidebarRoundedIcon from "@mui/icons-material/ViewSidebarRounded";
import VideocamOffRoundedIcon from "@mui/icons-material/VideocamOffRounded";
import VideocamRoundedIcon from "@mui/icons-material/VideocamRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import { Peer } from "peerjs";
import { io } from "socket.io-client";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";

import VideoTile from "../components/meeting/VideoTile";

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return "GU";
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function RoomPage() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [localStream, setLocalStream] = useState(null);
  const [peerId, setPeerId] = useState("");
  const [participants, setParticipants] = useState([]);
  const [participantStreams, setParticipantStreams] = useState({});
  const [pinnedId, setPinnedId] = useState("");
  const [isMicEnabled, setIsMicEnabled] = useState(true);
  const [isCameraEnabled, setIsCameraEnabled] = useState(true);
  const [permissionError, setPermissionError] = useState("");
  const [isParticipantsOpen, setIsParticipantsOpen] = useState(false);
  const [isLeaveDialogOpen, setIsLeaveDialogOpen] = useState(false);
  const [sidePanelMode, setSidePanelMode] = useState("participants");
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);

  const socketRef = useRef(null);
  const peerRef = useRef(null);
  const localStreamRef = useRef(null);
  const callsRef = useRef({});
  const leavingRef = useRef(false);
  const mediaRecorderRef = useRef(null);
  const recordingStreamRef = useRef(null);

  const rawServerUrl = import.meta.env.VITE_SERVER_URL || window.location.origin;
  const serverUrl = new URL(rawServerUrl);
  const meetingName = user?.name || "Guest User";

  useEffect(() => {
    let mounted = true;

    const setupMeeting = async () => {
      try {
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
          transports: ["websocket", "polling"],
        });

        const peer = new Peer(undefined, {
          host: serverUrl.hostname,
          port: serverUrl.port ? Number(serverUrl.port) : serverUrl.protocol === "https:" ? 443 : 80,
          secure: serverUrl.protocol === "https:",
          path: "/peerjs",
        });

        socketRef.current = socket;
        peerRef.current = peer;

        peer.on("open", (openedPeerId) => {
          if (!mounted) {
            return;
          }

          setPeerId(openedPeerId);
          setPinnedId((current) => current || openedPeerId);
          socket.emit("join-room", roomId, openedPeerId, meetingName);
        });

        peer.on("call", (call) => {
          call.answer(stream);
          callsRef.current[call.peer] = call;

          call.on("stream", (remoteStream) => {
            setParticipantStreams((current) => ({
              ...current,
              [call.peer]: remoteStream,
            }));
          });

          call.on("close", () => {
            setParticipantStreams((current) => {
              const next = { ...current };
              delete next[call.peer];
              return next;
            });
            delete callsRef.current[call.peer];
          });
        });

        socket.on("user-connected", (remotePeerId) => {
          if (!peerRef.current || !localStreamRef.current || callsRef.current[remotePeerId]) {
            return;
          }

          const call = peerRef.current.call(remotePeerId, localStreamRef.current);
          if (!call) {
            return;
          }

          callsRef.current[remotePeerId] = call;

          call.on("stream", (remoteStream) => {
            setParticipantStreams((current) => ({
              ...current,
              [remotePeerId]: remoteStream,
            }));
          });

          call.on("close", () => {
            setParticipantStreams((current) => {
              const next = { ...current };
              delete next[remotePeerId];
              return next;
            });
            delete callsRef.current[remotePeerId];
          });
        });

        socket.on("user-disconnected", (remotePeerId) => {
          callsRef.current[remotePeerId]?.close();

          setParticipantStreams((current) => {
            const next = { ...current };
            delete next[remotePeerId];
            return next;
          });
        });

        socket.on("participants", (nextParticipants) => {
          if (!mounted) {
            return;
          }

          setParticipants(nextParticipants);

          setPinnedId((currentPinnedId) => {
            if (!currentPinnedId) {
              return nextParticipants[0]?.id || "";
            }

            const stillExists = nextParticipants.some((participant) => participant.id === currentPinnedId);
            return stillExists ? currentPinnedId : nextParticipants[0]?.id || "";
          });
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

        setPermissionError("Camera or microphone access was blocked. Allow permissions to join the meeting room.");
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
      socketRef.current?.disconnect();
      peerRef.current?.destroy();
      localStreamRef.current?.getTracks().forEach((track) => track.stop());
    };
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

  const enrichedParticipants = useMemo(() => {
    const mappedParticipants = participants.map((participant) => ({
      id: participant.id,
      name: participant.name,
      audioEnabled: participant.audio !== false,
      videoEnabled: participant.video !== false,
      isSelf: participant.id === peerId,
      stream: participant.id === peerId ? localStream : participantStreams[participant.id] || null,
    }));

    const hasSelfParticipant = mappedParticipants.some((participant) => participant.id === peerId);

    if (peerId && localStream && !hasSelfParticipant) {
      mappedParticipants.unshift({
        id: peerId,
        name: meetingName,
        audioEnabled: isMicEnabled,
        videoEnabled: isCameraEnabled,
        isSelf: true,
        stream: localStream,
      });
    }

    return mappedParticipants;
  }, [isCameraEnabled, isMicEnabled, localStream, meetingName, participantStreams, participants, peerId]);

  const pinnedParticipant = enrichedParticipants.find((participant) => participant.id === pinnedId) || null;
  const gridParticipants = pinnedParticipant
    ? enrichedParticipants.filter((participant) => participant.id !== pinnedParticipant.id)
    : enrichedParticipants;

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
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `meeting-${roomId}.webm`;
        anchor.click();
        URL.revokeObjectURL(url);
        recordingStreamRef.current?.getTracks().forEach((track) => track.stop());
        recordingStreamRef.current = null;
        mediaRecorderRef.current = null;
        setIsRecording(false);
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

  const handleLeaveMeeting = () => {
    leavingRef.current = true;
    setIsLeaveDialogOpen(false);
    navigate("/", { replace: true });
  };

  return (
    <Box
      sx={{
        height: "100vh",
        p: { xs: 1.25, md: 1.75 },
        overflow: "hidden",
        background:
          "radial-gradient(circle at top left, rgba(42,157,143,0.18), transparent 18%), radial-gradient(circle at bottom right, rgba(217,93,57,0.18), transparent 22%), linear-gradient(180deg, #07111e 0%, #0f1d31 48%, #0f172a 100%)",
      }}
    >
      <Stack spacing={1.5} sx={{ height: "100%", minHeight: 0 }}>
        <Stack
          direction={{ xs: "column", lg: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "stretch", lg: "center" }}
          spacing={1.25}
          sx={{
            px: 1.25,
            py: 1,
            flexShrink: 0,
            borderRadius: 4,
            bgcolor: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.08)",
            backdropFilter: "blur(12px)",
          }}
        >
          <Stack spacing={0.4}>
            <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.68)", textTransform: "uppercase", letterSpacing: "0.12em" }}>
              Meeting Room
            </Typography>
            <Typography variant="body2" sx={{ color: "white", fontWeight: 700, fontSize: "0.92rem" }}>
              {roomId}
            </Typography>
          </Stack>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={0.9}>
            <Chip size="small" label={meetingName} sx={{ color: "white", bgcolor: "rgba(255,255,255,0.10)" }} />
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<ContentCopyRoundedIcon />}
              onClick={handleCopyRoomId}
              size="small"
              sx={{ minHeight: 34, px: 1.25, borderColor: "rgba(255,255,255,0.18)", color: "white" }}
            >
              Copy ID
            </Button>
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<PeopleAltRoundedIcon />}
              onClick={handleOpenParticipants}
              size="small"
              sx={{ minHeight: 34, px: 1.25, borderColor: "rgba(255,255,255,0.18)", color: "white" }}
            >
              People ({enrichedParticipants.length})
            </Button>
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<ChatBubbleOutlineRoundedIcon />}
              onClick={handleOpenChat}
              size="small"
              sx={{ minHeight: 34, px: 1.25, borderColor: "rgba(255,255,255,0.18)", color: "white" }}
            >
              Chat
            </Button>
          </Stack>
        </Stack>

        {permissionError ? (
          <Alert severity="error" sx={{ borderRadius: 4 }}>
            {permissionError}
          </Alert>
        ) : null}

        <Stack spacing={1.5} sx={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
          {pinnedParticipant ? (
            <Box sx={{ flex: { xs: "0 0 44%", md: "0 0 48%" }, minHeight: 0 }}>
              <VideoTile participant={pinnedParticipant} isPinned onPin={() => setPinnedId("")} />
            </Box>
          ) : null}

          <Box
            sx={{
              flex: 1,
              minHeight: 0,
              display: "grid",
              gap: 1.5,
              gridTemplateColumns: {
                xs: "repeat(1, minmax(0, 1fr))",
                sm: "repeat(2, minmax(0, 1fr))",
                lg: "repeat(auto-fit, minmax(180px, 1fr))",
              },
              gridAutoRows: "minmax(0, 1fr)",
              alignItems: "stretch",
              overflow: "hidden",
            }}
          >
            {gridParticipants.map((participant) => (
              <Box key={participant.id} sx={{ minHeight: 0 }}>
                <VideoTile participant={participant} isPinned={false} onPin={() => setPinnedId(participant.id)} />
              </Box>
            ))}
          </Box>
        </Stack>

        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent="space-between"
          spacing={1.25}
          sx={{
            px: 1.25,
            py: 1,
            flexShrink: 0,
            borderRadius: 4,
            bgcolor: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.08)",
            backdropFilter: "blur(12px)",
          }}
        >
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button
              variant={isMicEnabled ? "contained" : "outlined"}
              color={isMicEnabled ? "secondary" : "inherit"}
              startIcon={isMicEnabled ? <MicRoundedIcon /> : <MicOffRoundedIcon />}
              onClick={handleToggleMic}
              size="small"
              sx={{ minHeight: 38, color: isMicEnabled ? undefined : "white", borderColor: "rgba(255,255,255,0.18)" }}
            >
              {isMicEnabled ? "Mute" : "Unmute"}
            </Button>
            <Button
              variant={isCameraEnabled ? "contained" : "outlined"}
              color={isCameraEnabled ? "primary" : "inherit"}
              startIcon={isCameraEnabled ? <VideocamRoundedIcon /> : <VideocamOffRoundedIcon />}
              onClick={handleToggleCamera}
              size="small"
              sx={{ minHeight: 38, color: isCameraEnabled ? undefined : "white", borderColor: "rgba(255,255,255,0.18)" }}
            >
              {isCameraEnabled ? "Stop video" : "Start video"}
            </Button>
            <Button
              variant={isRecording ? "contained" : "outlined"}
              color={isRecording ? "error" : "inherit"}
              startIcon={<RadioButtonCheckedRoundedIcon />}
              onClick={handleToggleRecording}
              size="small"
              sx={{ minHeight: 38, color: isRecording ? undefined : "white", borderColor: "rgba(255,255,255,0.18)" }}
            >
              {isRecording ? "Stop rec" : "Record"}
            </Button>
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<ChatBubbleOutlineRoundedIcon />}
              onClick={handleOpenChat}
              size="small"
              sx={{ minHeight: 38, color: "white", borderColor: "rgba(255,255,255,0.18)" }}
            >
              Chat
            </Button>
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<ViewSidebarRoundedIcon />}
              onClick={handleOpenParticipants}
              size="small"
              sx={{ minHeight: 38, color: "white", borderColor: "rgba(255,255,255,0.18)" }}
            >
              Side panel
            </Button>
          </Stack>

          <Button
            variant="contained"
            color="error"
            startIcon={<CallEndRoundedIcon />}
            onClick={() => setIsLeaveDialogOpen(true)}
            size="small"
            sx={{ minHeight: 38, alignSelf: { xs: "stretch", md: "center" } }}
          >
            Leave meeting
          </Button>
        </Stack>
      </Stack>

      <Drawer anchor="right" open={isParticipantsOpen} onClose={() => setIsParticipantsOpen(false)}>
        <Box
          sx={{
            width: { xs: 300, sm: 360 },
            height: "100%",
            p: 2,
            background: "linear-gradient(180deg, #fffdf9 0%, #f5eee5 100%)",
          }}
        >
          <Stack spacing={2}>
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
            <Divider />
            {sidePanelMode === "participants" ? (
              <List disablePadding>
                {enrichedParticipants.map((participant) => (
                  <ListItem
                    key={participant.id}
                    secondaryAction={
                      <IconButton edge="end" onClick={() => setPinnedId(participant.id)}>
                        <PushPinRoundedIcon color={participant.id === pinnedId ? "primary" : "inherit"} />
                      </IconButton>
                    }
                    sx={{
                      mb: 1,
                      borderRadius: 3,
                      bgcolor: "rgba(255,255,255,0.72)",
                      border: "1px solid rgba(15,23,42,0.08)",
                    }}
                  >
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: participant.videoEnabled ? "secondary.main" : "primary.main" }}>
                        {getInitials(participant.name)}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={`${participant.name}${participant.isSelf ? " (You)" : ""}`}
                      secondary={`${participant.audioEnabled ? "Mic on" : "Muted"} • ${participant.videoEnabled ? "Camera on" : "Camera off"}`}
                    />
                  </ListItem>
                ))}
              </List>
            ) : (
              <Stack spacing={1.5} sx={{ minHeight: 0, height: "calc(100vh - 160px)" }}>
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
                          bgcolor: message.isSelf ? "rgba(42,157,143,0.16)" : "rgba(255,255,255,0.72)",
                          border: "1px solid rgba(15,23,42,0.08)",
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
                <Stack direction="row" spacing={1} sx={{ p: 1, borderRadius: 3, bgcolor: "rgba(255,255,255,0.72)", border: "1px solid rgba(15,23,42,0.08)" }}>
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
                    sx={{ flex: 1 }}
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

export default RoomPage;
