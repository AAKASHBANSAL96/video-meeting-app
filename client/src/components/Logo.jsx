import { Box, Stack, Typography } from "@mui/material";
import VideocamRoundedIcon from "@mui/icons-material/VideocamRounded";

function Logo({ size = 40, showText = true, textVariant = "subtitle1" }) {
  return (
    <Stack direction="row" spacing={1.25} alignItems="center">
      <Box
        sx={{
          width: size,
          height: size,
          borderRadius: "12px",
          display: "grid",
          placeItems: "center",
          color: "#fff",
          flexShrink: 0,
          background: "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
          boxShadow: "0 8px 20px rgba(99, 102, 241, 0.35)",
        }}
      >
        <VideocamRoundedIcon sx={{ fontSize: size * 0.55 }} />
      </Box>
      {showText ? (
        <Box>
          <Typography variant={textVariant} sx={{ fontWeight: 800, lineHeight: 1.1, letterSpacing: -0.3 }}>
            MeetNow
          </Typography>
          <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 500 }}>
            Video Meetings
          </Typography>
        </Box>
      ) : null}
    </Stack>
  );
}

export default Logo;
