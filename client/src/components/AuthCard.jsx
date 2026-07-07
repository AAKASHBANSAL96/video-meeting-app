import { Box, Paper, Stack, Typography } from "@mui/material";

function AuthCard({ title, subtitle, children, accent = "primary.main" }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 3, md: 4 },
        borderRadius: 5,
        bgcolor: "background.paper",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow: "0 24px 60px rgba(0, 0, 0, 0.35)",
      }}
    >
      <Stack spacing={3}>
        <Box>
          <Typography sx={{ textTransform: "uppercase", letterSpacing: "0.18em", color: accent, fontWeight: 700, fontSize: 12 }}>
            Account access
          </Typography>
          <Typography variant="h4" sx={{ mt: 1, mb: 1 }}>
            {title}
          </Typography>
          <Typography color="text.secondary">{subtitle}</Typography>
        </Box>
        {children}
      </Stack>
    </Paper>
  );
}

export default AuthCard;
