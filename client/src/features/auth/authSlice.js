import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  getCurrentUserRequest,
  getGoogleAvailabilityRequest,
  loginUserRequest,
  registerUserRequest,
} from "../../api/authApi";

export const registerUser = createAsyncThunk("auth/registerUser", async (payload, thunkAPI) => {
  try {
    const response = await registerUserRequest(payload);
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || "Registration failed.");
  }
});

export const loginUser = createAsyncThunk("auth/loginUser", async (payload, thunkAPI) => {
  try {
    const response = await loginUserRequest(payload);
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || "Login failed.");
  }
});

export const fetchProfile = createAsyncThunk("auth/fetchProfile", async (token, thunkAPI) => {
  try {
    const response = await getCurrentUserRequest(token);
    return response.data.user;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || "Unable to load your profile.");
  }
});

export const fetchGoogleAvailability = createAsyncThunk("auth/fetchGoogleAvailability", async (_, thunkAPI) => {
  try {
    const response = await getGoogleAvailabilityRequest();
    return response.data.available;
  } catch (_error) {
    return thunkAPI.rejectWithValue(false);
  }
});

const initialState = {
  token: null,
  user: null,
  loading: false,
  error: null,
  googleAvailable: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    logout(state) {
      state.token = null;
      state.user = null;
      state.loading = false;
      state.error = null;
    },
    setCredentials(state, action) {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchGoogleAvailability.fulfilled, (state, action) => {
        state.googleAvailable = action.payload;
      });
  },
});

export const { clearAuthError, logout, setCredentials } = authSlice.actions;
export default authSlice.reducer;
