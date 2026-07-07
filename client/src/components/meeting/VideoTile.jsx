import { useEffect, useRef } from "react";
import { keyframes } from "@emotion/react";
import { Avatar, Box, Chip, Stack } from "@mui/material";
import MicOffRoundedIcon from "@mui/icons-material/MicOffRounded";
import MicRoundedIcon from "@mui/icons-material/MicRounded";
import PresentToAllRoundedIcon from "@mui/icons-material/PresentToAllRounded";
import VideocamOffRoundedIcon from "@mui/icons-material/VideocamOffRounded";

const floatUp = keyframes`
  0% { transform: translateY(0) scale(0.5); opacity: 0; }
  20% { transform: translateY(-16px) scale(1); opacity: 1; }
  100% { transform: translateY(-120px) scale(1.15); opacity: 0; }
`;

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

function VideoTile({ participant, isPresenting = false, reaction = null, highlight = false }) {
  const showVideo = participant.videoEnabled && Boolean(participant.stream) && !isPresenting;
  const localVideoRef = useRef(null);

  useEffect(() => {
    const node = localVideoRef.current;

    if (!node || !participant.stream || !showVideo) {
      return;
    }

    if (node.srcObject !== participant.stream) {
      node.srcObject = participant.stream;
    }

    const playPromise = node.play?.();
    if (playPromise?.catch) {
      playPromise.catch(() => {});
    }
  }, [participant.stream, showVideo]);

  return (
    <Box
      sx={{
        position: "relative",
        height: "100%",
        minHeight: 0,
        borderRadius: 4,
        overflow: "hidden",
        border: highlight ? "2px solid #6366F1" : "1px solid rgba(255,255,255,0.08)",
        boxShadow: highlight ? "0 0 0 4px rgba(99,102,241,0.18)" : "0 12px 30px rgba(0,0,0,0.28)",
        background: showVideo
          ? "linear-gradient(180deg, rgba(15,23,42,0.08), rgba(15,23,42,0.44))"
          : "radial-gradient(circle at top, rgba(99,102,241,0.28), transparent 45%), linear-gradient(160deg, #1a2138, #171e33 55%, #141b2e 100%)",
      }}
    >
      {isPresenting ? (
        <Stack alignItems="center" justifyContent="center" spacing={1.5} sx={{ width: "100%", height: "100%" }}>
          <PresentToAllRoundedIcon sx={{ fontSize: 40, color: "secondary.main" }} />
          <Chip label="Presenting screen" color="secondary" size="small" />
        </Stack>
      ) : showVideo ? (
        <Box
          component="video"
          ref={localVideoRef}
          autoPlay
          playsInline
          muted={participant.isSelf}
          sx={{
            width: "100%",
            height: "100%",
            display: "block",
            objectFit: "cover",
            backgroundColor: "#0b1220",
            transform: participant.isSelf ? "scaleX(-1)" : "none",
          }}
        />
      ) : (
        <Stack alignItems="center" justifyContent="center" spacing={2} sx={{ width: "100%", height: "100%", minHeight: 0 }}>
          <Avatar
            sx={{
              width: 84,
              height: 84,
              fontSize: "1.6rem",
              fontWeight: 700,
              color: "#fff",
              background: "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
              border: "4px solid rgba(255,255,255,0.08)",
            }}
          >
            {getInitials(participant.name)}
          </Avatar>
          <Chip
            icon={<VideocamOffRoundedIcon />}
            label="Camera off"
            sx={{ color: "white", bgcolor: "rgba(255,255,255,0.10)", borderRadius: 999 }}
          />
        </Stack>
      )}

      {reaction ? (
        <Box
          sx={{
            position: "absolute",
            bottom: 56,
            left: "50%",
            fontSize: 34,
            animation: `${floatUp} 1.4s ease-out forwards`,
            pointerEvents: "none",
          }}
        >
          {reaction}
        </Box>
      ) : null}

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{
          position: "absolute",
          insetInline: 0,
          bottom: 0,
          p: 1.25,
          background: "linear-gradient(180deg, rgba(2,6,23,0) 0%, rgba(2,6,23,0.85) 100%)",
        }}
      >
        <Chip
          label={`${participant.name}${participant.isSelf ? " (You)" : ""}`}
          size="small"
          sx={{
            maxWidth: 160,
            color: "white",
            bgcolor: "rgba(255,255,255,0.12)",
            "& .MuiChip-label": { overflow: "hidden", textOverflow: "ellipsis" },
          }}
        />
        <Box
          sx={{
            width: 26,
            height: 26,
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
            color: "#fff",
            bgcolor: participant.audioEnabled ? "rgba(16,185,129,0.85)" : "rgba(239,68,68,0.85)",
          }}
        >
          {participant.audioEnabled ? <MicRoundedIcon sx={{ fontSize: 15 }} /> : <MicOffRoundedIcon sx={{ fontSize: 15 }} />}
        </Box>
      </Stack>
    </Box>
  );
}

export default VideoTile;
