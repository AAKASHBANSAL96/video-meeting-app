import { useEffect, useRef } from "react";
import { Avatar, Box, Chip, Stack } from "@mui/material";
import MicOffRoundedIcon from "@mui/icons-material/MicOffRounded";
import MicRoundedIcon from "@mui/icons-material/MicRounded";
import VideocamOffRoundedIcon from "@mui/icons-material/VideocamOffRounded";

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

function VideoTile({ participant }) {
  const showVideo = participant.videoEnabled && Boolean(participant.stream);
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
        borderRadius: 5,
        overflow: "hidden",
        border: "1px solid rgba(255,255,255,0.08)",
        background:
          showVideo
            ? "linear-gradient(180deg, rgba(15,23,42,0.08), rgba(15,23,42,0.44))"
            : "radial-gradient(circle at top, rgba(217,93,57,0.42), transparent 32%), linear-gradient(160deg, #132238, #1f3b52 48%, #244d56 100%)",
        boxShadow: "0 16px 40px rgba(15,23,42,0.18)",
      }}
    >
      {showVideo ? (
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
            backgroundColor: "#06111f",
            transform: participant.isSelf ? "scaleX(-1)" : "none",
          }}
        />
      ) : (
        <Stack
          alignItems="center"
          justifyContent="center"
          spacing={2}
          sx={{ width: "100%", height: "100%", minHeight: 0 }}
        >
          <Avatar
            sx={{
              width: 84,
              height: 84,
              fontSize: "1.6rem",
              fontWeight: 700,
              color: "#132238",
              bgcolor: "#f4efe6",
              border: "4px solid rgba(255,255,255,0.12)",
            }}
          >
            {getInitials(participant.name)}
          </Avatar>
          <Chip
            icon={<VideocamOffRoundedIcon />}
            label="Camera off"
            sx={{
              color: "white",
              bgcolor: "rgba(255,255,255,0.14)",
              borderRadius: 999,
            }}
          />
        </Stack>
      )}

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{
          position: "absolute",
          insetInline: 0,
          bottom: 0,
          p: 1.5,
          background: "linear-gradient(180deg, rgba(2,6,23,0) 0%, rgba(2,6,23,0.82) 100%)",
        }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Chip
            label={`${participant.name}${participant.isSelf ? " (You)" : ""}`}
            sx={{
              maxWidth: 200,
              color: "white",
              bgcolor: "rgba(255,255,255,0.12)",
              "& .MuiChip-label": {
                overflow: "hidden",
                textOverflow: "ellipsis",
              },
            }}
          />
          <Chip
            icon={participant.audioEnabled ? <MicRoundedIcon /> : <MicOffRoundedIcon />}
            label={participant.audioEnabled ? "Mic on" : "Muted"}
            sx={{ color: "white", bgcolor: "rgba(255,255,255,0.12)" }}
          />
        </Stack>

        <Box />
      </Stack>
    </Box>
  );
}

export default VideoTile;
