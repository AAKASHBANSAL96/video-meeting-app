import { useEffect, useState } from "react";
import { Alert, Button, CircularProgress, Divider, Stack, TextField, Typography } from "@mui/material";
import GoogleIcon from "@mui/icons-material/Google";
import LoginRoundedIcon from "@mui/icons-material/LoginRounded";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import AuthCard from "../components/AuthCard";
import AuthLayout from "../components/AuthLayout";
import { clearAuthError, fetchGoogleAvailability, loginUser } from "../features/auth/authSlice";

function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loading, error, token, googleAvailable } = useSelector((state) => state.auth);
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const serverUrl = import.meta.env.VITE_SERVER_URL || "http://localhost:3030";

  useEffect(() => {
    dispatch(fetchGoogleAvailability());
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (token) {
      navigate("/", { replace: true });
    }
  }, [navigate, token]);

  const handleChange = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const result = await dispatch(loginUser(form));

    if (loginUser.fulfilled.match(result)) {
      navigate("/", { replace: true });
    }
  };

  return (
    <AuthLayout>
      <AuthCard
        title="Welcome back"
        subtitle="Use your email and password to continue into MeetNow."
        accent="secondary.main"
      >
        <Stack component="form" spacing={2} onSubmit={handleSubmit}>
          {searchParams.get("google") === "failed" ? (
            <Alert severity="error" sx={{ borderRadius: 3 }}>
              Google login failed. Please try again after configuring Google OAuth.
            </Alert>
          ) : null}

          {error ? (
            <Alert severity="error" sx={{ borderRadius: 3 }}>
              {error}
            </Alert>
          ) : null}

          <TextField label="Email" type="email" value={form.email} onChange={handleChange("email")} required fullWidth />
          <TextField label="Password" type="password" value={form.password} onChange={handleChange("password")} required fullWidth />

          <Button
            type="submit"
            variant="contained"
            size="large"
            startIcon={loading ? <CircularProgress color="inherit" size={18} /> : <LoginRoundedIcon />}
            disabled={loading}
          >
            Login
          </Button>

          <Divider>or</Divider>

          <Button
            variant="outlined"
            size="large"
            startIcon={<GoogleIcon />}
            href={`${serverUrl}/api/auth/google`}
            disabled={!googleAvailable}
          >
            {googleAvailable ? "Continue with Google" : "Google login needs .env setup"}
          </Button>

          <Typography color="text.secondary">
            Need an account? <Link to="/register">Create one here</Link>
          </Typography>
        </Stack>
      </AuthCard>
    </AuthLayout>
  );
}

export default LoginPage;
