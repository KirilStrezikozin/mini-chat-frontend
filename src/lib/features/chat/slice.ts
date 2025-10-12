import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import * as z from "zod";

import apiClient from "@/lib/api/axios";
import { AppThunk, RootState } from "@/lib/store";

import {
  ChatInfo,
  ChatInfoArray,
  ChatInfoArraySchema,
  FullNameSchema,
  ID,
  UserNameSchema,
  UserSchema,
  type User,
} from "./schema";

interface ChatState {
  user?: User;
  error?: string;
  chats?: ChatInfoArray;
  activeChatUserID?: ID;
}

const initialState: ChatState = {};

class ChatWithUserExistsError extends Error {
  constructor() {
    super("Cannot add a new chat with this user, the chat already exists");
    this.name = "ChatWithUserExistsError";
  }
}

class ChatNotFoundError extends Error {
  constructor() {
    super("Chat with this user does not exist");
    this.name = "ChatNotFoundError";
  }
}

class UserNotLoadedError extends Error {
  constructor() {
    super("User data has not been loaded");
    this.name = "UserNotLoadedError";
  }
}

export const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<ChatState["user"]>) => {
      state.user = action.payload;
    },
    editUserName: (
      state,
      action: PayloadAction<z.infer<typeof UserNameSchema>>,
    ) => {
      if (!state.user) {
        throw new UserNotLoadedError();
      }
      state.user.username = action.payload;
    },
    editFullName: (
      state,
      action: PayloadAction<z.infer<typeof FullNameSchema>>,
    ) => {
      if (!state.user) {
        throw new UserNotLoadedError();
      }
      state.user.fullname = action.payload;
    },
    setError: (state, action: PayloadAction<ChatState["error"]>) => {
      state.error = action.payload;
      if (state.error) console.error(state.error);
    },
    addChat: (state, action: PayloadAction<ChatInfo>) => {
      const newChat = action.payload;
      if (!state.chats) {
        state.chats = [];
      } else if (state.chats.find((chat) => chat.id === newChat.id)) {
        throw new ChatWithUserExistsError();
      }
      console.log("add new: ", action.payload);
      state.chats.push(newChat);
      state.activeChatUserID = newChat.id;
    },
    removeChat: (state, action: PayloadAction<ID>) => {
      const index = state.chats?.findIndex(
        (chat) => chat.id === action.payload,
      );
      if (index == undefined) {
        throw new ChatNotFoundError();
      }
      if (state.activeChatUserID === state.chats![index].id) {
        state.activeChatUserID = undefined;
      }
      state.chats!.splice(index, 1);
    },
    setChats: (state, action: PayloadAction<ChatState["chats"]>) => {
      state.chats = action.payload;
    },
    setActiveChat: (state, action: PayloadAction<ID>) => {
      console.log("set active: ", action.payload);
      if (
        !state.chats ||
        !state.chats.find((chat) => chat.id === action.payload)
      ) {
        throw new ChatNotFoundError();
      }
      state.activeChatUserID = action.payload;
    },
  },
});

export const selectUser = (state: RootState) => state.chat.user;
export const selectError = (state: RootState) => state.chat.error;
export const selectChats = (state: RootState) => state.chat.chats;
export const selectActiveChat = (state: RootState) => {
  if (!state.chat.chats) return undefined;
  const id = state.chat.activeChatUserID;
  return id ? state.chat.chats.find((chat) => chat.id === id) : undefined;
};

export const loadUser = (): AppThunk => {
  return async (dispatch) => {
    const error = "Could not load user data";
    apiClient
      .get("/user")
      .then((resp) => {
        const res = UserSchema.safeParse(resp.data);
        if (res.success) dispatch(setUser(res.data));
        else dispatch(setError(error));
      })
      .catch(() => dispatch(setError(error)));
  };
};

export const loadChats = (): AppThunk => {
  return async (dispatch) => {
    const error = "Could not load chats";
    apiClient
      .get("/chats")
      .then((resp) => {
        const res = ChatInfoArraySchema.safeParse(resp.data);
        if (res.success) dispatch(setChats(res.data));
        else dispatch(setError(error));
        console.log(res.success);
      })
      .catch(() => dispatch(setError(error)));
  };
};

export const leaveChat = (chatID: ID, withUserID: ID): AppThunk => {
  return async (dispatch) => {
    const error = "Could not leave chat";
    apiClient
      .post("/chats/leave", { id: chatID })
      .then(() => dispatch(removeChat(withUserID)))
      .catch(() => dispatch(setError(error)));
  };
};

export const {
  setUser,
  editFullName,
  editUserName,
  setError,
  addChat,
  removeChat,
  setChats,
  setActiveChat,
} = chatSlice.actions;

export default chatSlice.reducer;
