import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  history: [],
  recordings: [],
};

const meetingsSlice = createSlice({
  name: "meetings",
  initialState,
  reducers: {
    upsertMeetingRecord(state, action) {
      const record = action.payload;
      const existingIndex = state.history.findIndex((item) => item.roomId === record.roomId);

      if (existingIndex >= 0) {
        state.history[existingIndex] = { ...state.history[existingIndex], ...record };
      } else {
        state.history.unshift(record);
      }

      state.history = state.history.slice(0, 50);
    },
    addRecording(state, action) {
      state.recordings.unshift(action.payload);
      state.recordings = state.recordings.slice(0, 30);
    },
    removeRecording(state, action) {
      state.recordings = state.recordings.filter((recording) => recording.id !== action.payload);
    },
    clearMeetingsData(state) {
      state.history = [];
      state.recordings = [];
    },
  },
});

export const { upsertMeetingRecord, addRecording, removeRecording, clearMeetingsData } = meetingsSlice.actions;
export default meetingsSlice.reducer;
