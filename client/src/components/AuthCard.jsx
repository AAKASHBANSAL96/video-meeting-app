import { Box, Paper, Stack, Typography } from "@mui/material";

function AuthCard({ title, subtitle, children, accent = "primary.main" }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 3, md: 4 },
        borderRadius: 5,
        backgroundColor: "rgba(255,255,255,0.8)",
        backdropFilter: "blur(12px)",
        border: "1px solid rgba(15, 23, 42, 0.08)",
        boxShadow: "0 24px 60px rgba(15, 23, 42, 0.10)",
      }}
    >
      <Stack spacing={3}>
        <Box>
          <Typography sx={{ textTransform: "uppercase", letterSpacing: "0.18em", color: accent, fontWeight: 700, fontSize: 12 }}>
            Account access
          </Typography>
          <Typography variant="h4" sx={{ mt: 1, mb: 1, fontWeight: 700 }}>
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
