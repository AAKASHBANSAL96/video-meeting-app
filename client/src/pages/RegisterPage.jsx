import { useEffect, useState } from "react";
import { Alert, Button, CircularProgress, Stack, TextField, Typography } from "@mui/material";
import PersonAddAltRoundedIcon from "@mui/icons-material/PersonAddAltRounded";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import AuthCard from "../components/AuthCard";
import AuthLayout from "../components/AuthLayout";
import { clearAuthError, registerUser } from "../features/auth/authSlice";

function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, token } = useSelector((state) => state.auth);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  useEffect(() => {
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
    const result = await dispatch(registerUser(form));

    if (registerUser.fulfilled.match(result)) {
      navigate("/", { replace: true });
    }
  };

  return (
    <AuthLayout>
      <AuthCard
        title="Create your account"
        subtitle="Register with your name, email and password. Your data will be stored securely."
      >
        <Stack component="form" spacing={2} onSubmit={handleSubmit}>
          {error ? (
            <Alert severity="error" sx={{ borderRadius: 3 }}>
              {error}
            </Alert>
          ) : null}

          <TextField label="Name" value={form.name} onChange={handleChange("name")} required fullWidth />
          <TextField label="Email" type="email" value={form.email} onChange={handleChange("email")} required fullWidth />
          <TextField label="Password" type="password" value={form.password} onChange={handleChange("password")} required fullWidth />

          <Button
            type="submit"
            variant="contained"
            size="large"
            startIcon={loading ? <CircularProgress color="inherit" size={18} /> : <PersonAddAltRoundedIcon />}
            disabled={loading}
          >
            Register
          </Button>

          <Typography color="text.secondary">
            Already have an account? <Link to="/login">Log in here</Link>
          </Typography>
        </Stack>
      </AuthCard>
    </AuthLayout>
  );
}

export default RegisterPage;
