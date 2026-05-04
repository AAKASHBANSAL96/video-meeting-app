import { Box, Button, Chip, Container, Stack, Typography } from "@mui/material";
import VideocamRoundedIcon from "@mui/icons-material/VideocamRounded";
import { Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { logout } from "../features/auth/authSlice";

function AppShell({ children }) {
  const location = useLocation();
  const dispatch = useDispatch();
  const { token, user } = useSelector((state) => state.auth);

  if (location.pathname.startsWith("/room/")) {
    return <>{children}</>;
  }

  return (
    <Box sx={{ minHeight: "100vh", py: { xs: 1.5, md: 2.5 } }}>
      <Container maxWidth="lg">
        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", md: "center" }}
          spacing={2}
          sx={{
            mb: 2.5,
            p: 1.5,
            borderRadius: 1,
            backdropFilter: "blur(12px)",
            backgroundColor: "rgba(255,255,255,0.72)",
            border: "1px solid rgba(15, 23, 42, 0.08)",
            boxShadow: "0 18px 50px rgba(15, 23, 42, 0.08)",
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                width: 46,
                height: 46,
                borderRadius: 1,
                display: "grid",
                placeItems: "center",
                color: "common.white",
                background: "linear-gradient(135deg, #d95d39, #2a9d8f)",
              }}
            >
              <VideocamRoundedIcon />
            </Box>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Video Meet
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Secure meetings and account sync
              </Typography>
            </Box>
          </Stack>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ xs: "stretch", sm: "center" }}>
            {token && user ? (
              <>
                <Chip label={`Signed in as ${user.name}`} color="secondary" variant="filled" />
                <Button variant="outlined" color="secondary" onClick={() => dispatch(logout())}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button component={Link} to="/login" variant={location.pathname === "/login" ? "contained" : "outlined"} color="secondary">
                  Login
                </Button>
                <Button component={Link} to="/register" variant={location.pathname === "/register" ? "contained" : "outlined"} color="primary">
                  Register
                </Button>
              </>
            )}
          </Stack>
        </Stack>
        {children}
      </Container>
    </Box>
  );
}

export default AppShell;
