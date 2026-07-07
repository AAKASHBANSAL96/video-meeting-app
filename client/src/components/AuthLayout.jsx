import { Box, Stack } from "@mui/material";
import { Link } from "react-router-dom";

import Logo from "./Logo";

function AuthLayout({ children }) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        p: { xs: 2, sm: 3 },
        background:
          "radial-gradient(circle at top left, rgba(99, 102, 241, 0.22), transparent 26%), radial-gradient(circle at bottom right, rgba(139, 92, 246, 0.2), transparent 24%), linear-gradient(180deg, #0b1220 0%, #0f172a 55%, #0b1220 100%)",
      }}
    >
      <Stack spacing={3} sx={{ width: "min(460px, 100%)" }}>
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          <Link to="/">
            <Logo size={48} textVariant="h6" />
          </Link>
        </Box>
        {children}
      </Stack>
    </Box>
  );
}

export default AuthLayout;
