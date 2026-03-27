import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";

/*
Redux Store

This is the central state container for the application.
All Redux slices are combined here.
*/

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
});

/*
Types for Redux

These help TypeScript understand
the structure of the Redux state.
*/

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;