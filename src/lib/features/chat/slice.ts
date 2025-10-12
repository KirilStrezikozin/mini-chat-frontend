import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import * as z from "zod";

import apiClient from "@/lib/api/axios";
import { AppThunk, RootState } from "@/lib/store";

import {
  ChatNotFoundError,
  ChatWithUserExistsError,
  UserNotLoadedError,
} from "./error";
import {
  type ChatInfo,
  type ChatInfoArray,
  ChatInfoArraySchema,
  FullNameSchema,
  type ID,
  type Message,
  MessageArray,
  MessageArraySchema,
  MessageSchema,
  type User,
  UserNameSchema,
  UserSchema,
} from "./schema";

interface ChatState {
  user?: User;
  error?: string;
  chatsInfo?: ChatInfoArray;
  chatsMessages?: (MessageArray | undefined)[];
  activeChatUserID?: ID;
  messageText: string;
}

const initialState: ChatState = {
  messageText: "",
};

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
      if (!state.user) throw new UserNotLoadedError();
      state.user.username = action.payload;
    },
    editFullName: (
      state,
      action: PayloadAction<z.infer<typeof FullNameSchema>>,
    ) => {
      if (!state.user) throw new UserNotLoadedError();
      state.user.fullname = action.payload;
    },
    setError: (state, action: PayloadAction<ChatState["error"]>) => {
      state.error = action.payload;
      if (state.error) console.error(state.error);
    },
    addChat: (state, action: PayloadAction<ChatInfo>) => {
      const newChat = action.payload;

      if (!state.chatsInfo || !state.chatsMessages) {
        state.chatsInfo = [];
        state.chatsMessages = [];
      } else if (state.chatsInfo.find((chat) => chat.id === newChat.id)) {
        throw new ChatWithUserExistsError();
      }

      state.chatsInfo.push(newChat);
      state.chatsMessages.push(undefined);
      state.activeChatUserID = newChat.id;
    },
    removeChat: (state, action: PayloadAction<ID>) => {
      const index = state.chatsInfo?.findIndex(
        (chat) => chat.id === action.payload,
      );

      if (index === undefined || index === -1) {
        throw new ChatNotFoundError();
      }

      if (state.activeChatUserID === state.chatsInfo![index].id) {
        state.activeChatUserID = undefined;
      }

      state.chatsInfo!.splice(index, 1);
      state.chatsMessages!.splice(index, 1);
    },
    setChats: (state, action: PayloadAction<ChatState["chatsInfo"]>) => {
      state.chatsInfo = action.payload;
      state.chatsMessages = state.chatsInfo
        ? Array(state.chatsInfo.length).fill(undefined)
        : undefined;
    },
    setActiveChat: (state, action: PayloadAction<ID>) => {
      if (
        !state.chatsInfo ||
        !state.chatsInfo.find((chat) => chat.id === action.payload)
      ) {
        throw new ChatNotFoundError();
      }
      state.activeChatUserID = action.payload;
    },
    setMessageText: (
      state,
      action: PayloadAction<ChatState["messageText"]>,
    ) => {
      state.messageText = action.payload;
    },
    setChatMessages: (
      state,
      action: PayloadAction<{ chatID: ID; messages: MessageArray }>,
    ) => {
      const index = state.chatsInfo?.findIndex(
        (chat) => chat.chat_id == action.payload.chatID,
      );

      if (index === undefined || index === -1) {
        throw new ChatNotFoundError();
      }

      state.chatsMessages![index] = action.payload.messages;
    },
    addMessage: (state, action: PayloadAction<Message>) => {
      const index = state.chatsInfo?.findIndex(
        (chat) => chat.chat_id == action.payload.chat_id,
      );

      if (index === undefined || index === -1) {
        throw new ChatNotFoundError();
      }

      if (!state.chatsMessages![index]) state.chatsMessages![index] = [];
      state.chatsMessages![index].push(action.payload);
    },
  },
});

export const selectMessageText = (state: RootState) => state.chat.messageText;
export const selectUser = (state: RootState) => state.chat.user;
export const selectError = (state: RootState) => state.chat.error;
export const selectChatsInfo = (state: RootState) => state.chat.chatsInfo;

export const selectActiveChat = (state: RootState) => {
  if (!state.chat.chatsInfo) return undefined;
  const id = state.chat.activeChatUserID;
  return id ? state.chat.chatsInfo.find((chat) => chat.id === id) : undefined;
};

export const selectActiveChatMessages = (state: RootState) => {
  if (!state.chat.chatsInfo) return undefined;
  const id = state.chat.activeChatUserID;
  const index = state.chat.chatsInfo.findIndex((chat) => chat.id === id);
  if (index === undefined || index === -1) return undefined;
  return state.chat.chatsMessages ? state.chat.chatsMessages[index] : undefined;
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
      .get("/user/chats")
      .then((resp) => {
        const res = ChatInfoArraySchema.safeParse(resp.data);
        if (res.success) dispatch(setChats(res.data));
        else dispatch(setError(error));
      })
      .catch(() => dispatch(setError(error)));
  };
};

export const loadChatMessages = (chatID: ID): AppThunk => {
  return async (dispatch) => {
    const error = "Could not load messages for this chat";
    apiClient
      .get("/chat/messages", {
        params: {
          chat_id: chatID,
          since: 0,
          count: 10000,
          // TODO: set since, until, count (pagination)
        },
      })
      .then((resp) => {
        const res = MessageArraySchema.safeParse(resp.data);
        if (res.success) {
          dispatch(setChatMessages({ chatID: chatID, messages: res.data }));
        }
      })
      .catch(() => dispatch(setError(error)));
  };
};

export const leaveChat = (chatID: ID, withUserID: ID): AppThunk => {
  return async (dispatch) => {
    const error = "Could not leave chat";
    apiClient
      .post("/chat/leave", { id: chatID })
      .then(() => dispatch(removeChat(withUserID)))
      .catch(() => dispatch(setError(error)));
  };
};

export const handleIncomingMessage = (data: unknown): AppThunk => {
  return (dispatch) => {
    try {
      const res = MessageSchema.parse(JSON.parse(data as string));
      dispatch(addMessage(res));
      /* eslint-disable-next-line @typescript-eslint/no-unused-vars */
    } catch (error) {
      dispatch(setError("Could not load incoming messages"));
    }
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
  setMessageText,
  setChatMessages,
  addMessage,
} = chatSlice.actions;

export default chatSlice.reducer;
