import { useEffect } from "react";
import { Alert, Box, CircularProgress, Stack, Typography } from "@mui/material";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

import { setCredentials } from "../features/auth/authSlice";

function AuthSuccessPage() {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get("token");
    const serializedUser = params.get("user");

    if (!token || !serializedUser) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      const user = JSON.parse(serializedUser);
      dispatch(setCredentials({ token, user }));
      navigate("/", { replace: true });
    } catch (_error) {
      navigate("/login", { replace: true });
    }
  }, [dispatch, location.search, navigate]);

  return (
    <Box sx={{ minHeight: "50vh", display: "grid", placeItems: "center" }}>
      <Stack spacing={2} alignItems="center">
        <CircularProgress color="secondary" />
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Finalizing Google sign-in
        </Typography>
        <Alert severity="info" sx={{ borderRadius: 3 }}>
          Your session is being stored and you will be redirected automatically.
        </Alert>
      </Stack>
    </Box>
  );
}

export default AuthSuccessPage;
