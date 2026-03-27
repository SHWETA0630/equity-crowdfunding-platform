import { createSlice } from "@reduxjs/toolkit";
/*
Auth Slice
This slice manages authentication state
such as token, name and role.
*/
const authSlice = createSlice({
  name: "auth",

  initialState: {
    token: localStorage.getItem("token"),
    name: localStorage.getItem("name"),
    role: localStorage.getItem("role"),
  },

  reducers: {
    /*
    Login Success
    Saves user data to Redux state
    */
    loginSuccess: (state, action) => {

      state.token = action.payload.token;
      state.name = action.payload.name;
      state.role = action.payload.role;

    },
    /*
    Logout
    Clears authentication state
    */
    logout: (state) => {

      state.token = null;
      state.name = null;
      state.role = null;

    },

  },

});

export const { loginSuccess, logout } = authSlice.actions;

export default authSlice.reducer;