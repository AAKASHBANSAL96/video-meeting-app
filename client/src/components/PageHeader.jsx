import { Box, Stack, Typography } from "@mui/material";

function PageHeader({ title, subtitle, action }) {
  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      justifyContent="space-between"
      alignItems={{ xs: "flex-start", sm: "center" }}
      spacing={1.5}
      sx={{ mb: { xs: 2, md: 3 } }}
    >
      <Box>
        <Typography variant="h4" sx={{ fontSize: { xs: 22, md: 28 } }}>
          {title}
        </Typography>
        {subtitle ? (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {subtitle}
          </Typography>
        ) : null}
      </Box>
      {action ? <Box sx={{ width: { xs: "100%", sm: "auto" } }}>{action}</Box> : null}
    </Stack>
  );
}

export default PageHeader;
