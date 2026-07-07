import { combineReducers, configureStore } from "@reduxjs/toolkit";
import storage from "redux-persist/lib/storage";
import { persistReducer, persistStore } from "redux-persist";

import authReducer from "../features/auth/authSlice";
import meetingsReducer from "../features/meetings/meetingsSlice";

const persistConfig = {
  key: "zoom-meet-root",
  storage,
  whitelist: ["auth", "meetings"],
};

const rootReducer = combineReducers({
  auth: authReducer,
  meetings: meetingsReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export const persistor = persistStore(store);
