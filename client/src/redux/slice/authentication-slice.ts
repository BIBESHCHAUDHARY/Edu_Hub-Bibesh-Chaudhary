import { createSlice } from "@reduxjs/toolkit";

type HomeState = {
  token: string;
  email: string;
  role: string;
  userDetails: {
    id: string;
    specificId: string;
    full_name: string;
    email: string;
    role: string;
  };
  isAuthenticated: boolean;
  isLoading: boolean;
};

const initialState = {
  token: "",
  email: "",
  role: "",
  userDetails: {} as HomeState["userDetails"],
  isAuthenticated: false,
} as HomeState;

export const authentication = createSlice({
  name: "authentication",
  initialState,
  reducers: {
    setToken: (state, action) => {
      state.token = action.payload;
    },
    setIsAuthenticated: (state, action) => {
      state.isAuthenticated = action.payload;
    },
    setIsLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setEmail: (state, action) => {
      state.email = action.payload;
    },
    setRole: (state, action) => {
      state.role = action.payload;
    },
    setUserDetails: (state, action) => {
      state.userDetails = action.payload;
    },
    clearAuthentication: () => {
      return initialState;
    },
  },
});

export const {
  setToken,
  setEmail,
  setUserDetails,
  setRole,
  setIsAuthenticated,
  setIsLoading,
  clearAuthentication,
} = authentication.actions;
export default authentication.reducer;
