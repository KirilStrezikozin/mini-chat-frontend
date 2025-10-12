import apiClient from "@/lib/api/axios";
import { AppThunk, RootState } from "@/lib/store";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { UserSchema, type User } from "./schema";

interface ChatState {
  user?: User;
  error?: string;
}

const initialState: ChatState = {};

export const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<ChatState["user"]>) => {
      state.user = action.payload;
    },
    setError: (state, action: PayloadAction<ChatState["error"]>) => {
      state.error = action.payload;
    },
  },
});

export const selectUser = (state: RootState) => state.chat.user;
export const selectError = (state: RootState) => state.chat.error;

export const loadUser = (): AppThunk => {
  return async (dispatch) => {
    apiClient
      .get("/user")
      .then((resp) => {
        const res = UserSchema.safeParse(resp.data);
        if (res.success) dispatch(setUser(res.data));
        else dispatch(setError("Could not load user data"));
      })
      .catch(() => dispatch(setError("Could not load user data")));
  };
};

export const { setUser, setError } = chatSlice.actions;

export default chatSlice.reducer;
