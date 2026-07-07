import { useEffect } from "react";
import { Alert, CircularProgress, Paper, Stack, Typography } from "@mui/material";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

import AuthLayout from "../components/AuthLayout";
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
    <AuthLayout>
      <Paper
        elevation={0}
        sx={{ p: 4, borderRadius: 5, bgcolor: "background.paper", border: "1px solid rgba(255,255,255,0.08)" }}
      >
        <Stack spacing={2} alignItems="center">
          <CircularProgress color="secondary" />
          <Typography variant="h5">Finalizing Google sign-in</Typography>
          <Alert severity="info" sx={{ borderRadius: 3, width: "100%" }}>
            Your session is being stored and you will be redirected automatically.
          </Alert>
        </Stack>
      </Paper>
    </AuthLayout>
  );
}

export default AuthSuccessPage;
