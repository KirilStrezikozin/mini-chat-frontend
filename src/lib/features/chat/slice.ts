import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import * as z from "zod";

import apiClient from "@/lib/api/axios";
import { AppThunk, RootState } from "@/lib/store";

import { UserNotLoadedError } from "./error";
import {
  type Attachment,
  type AttachmentArray,
  AttachmentArraySchema,
  type ChatInfo,
  type ChatInfoArray,
  ChatInfoArraySchema,
  FullNameSchema,
  type ID,
  type Message,
  MessageAnnouncementSchema,
  type MessageArray,
  MessageArraySchema,
  type User,
  type UserID,
  UserNameSchema,
  UserSchema,
} from "./schema";

interface ChatState {
  user?: User;
  error?: string;
  chatsInfo?: ChatInfoArray;
  currentChat?: {
    id: ID;
    withUser: ID;
    messages: MessageArray;
    attachments: AttachmentArray;
  };
}

const initialState: ChatState = {};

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
      if (!state.chatsInfo) state.chatsInfo = [];

      const newChat = action.payload;
      const chatInfo = state.chatsInfo.find((chat) => chat.id === newChat.id);

      if (!chatInfo) state.chatsInfo.push(action.payload);
      state.currentChat = {
        id: action.payload.chat_id,
        withUser: action.payload.id,
        attachments: [],
        messages: [],
      };
    },
    removeChat: (state, action: PayloadAction<UserID>) => {
      state.chatsInfo = state.chatsInfo!.filter((v) => v.id !== action.payload);
      state.currentChat = undefined;
    },
    setChatsInfo: (state, action: PayloadAction<ChatState["chatsInfo"]>) => {
      state.chatsInfo = action.payload;
      state.currentChat = undefined;
    },
    setCurrentChat: (
      state,
      action: PayloadAction<{ withUser: ID; chatID: ID }>,
    ) => {
      if (state.currentChat?.withUser === action.payload.withUser) return;
      state.currentChat = {
        id: action.payload.chatID,
        withUser: action.payload.withUser,
        messages: [],
        attachments: [],
      };
    },
    setChatData: (
      state,
      action: PayloadAction<{
        messages: MessageArray;
        attachments: AttachmentArray;
      }>,
    ) => {
      state.currentChat!.attachments = action.payload.attachments;
      state.currentChat!.messages = action.payload.messages;
    },
    putMessage: (
      state,
      action: PayloadAction<{ message: Message; attachments: AttachmentArray }>,
    ) => {
      if (
        !state.currentChat ||
        action.payload.message.chat_id !== state.currentChat.id
      )
        return;

      const i = state.currentChat.messages.findIndex(
        (v) => v.id === action.payload.message.id,
      );

      if (i === -1) {
        state.currentChat.messages.push(action.payload.message);
        state.currentChat.attachments = [
          ...state.currentChat.attachments,
          ...action.payload.attachments,
        ];
      } else {
        state.currentChat.messages[i] = action.payload.message;
      }
    },
    deleteMessage: (state, action: PayloadAction<{ id: ID; chat_id: ID }>) => {
      if (!state.currentChat || action.payload.chat_id !== state.currentChat.id)
        return;

      state.currentChat!.messages = state.currentChat!.messages.filter(
        (v) => v.id !== action.payload.id,
      );
      state.currentChat!.attachments = state.currentChat!.attachments.filter(
        (v) => v.message_id !== action.payload.id,
      );
    },
    addAttachment: (state, action: PayloadAction<Attachment>) => {
      const message = state.currentChat!.messages.find(
        (v) => v.id !== action.payload.message_id,
      );
      if (!message) return;

      state.currentChat?.attachments.push(action.payload);
    },
    editMessage: (
      state,
      action: PayloadAction<{ messageIndex: number; content: string }>,
    ) => {
      state.currentChat!.messages[action.payload.messageIndex].content =
        action.payload.content;
    },
  },
});

export const selectUser = (state: RootState) => state.chat.user;
export const selectError = (state: RootState) => state.chat.error;
export const selectChatsInfo = (state: RootState) => state.chat.chatsInfo;
export const selectCurrentChat = (state: RootState) => state.chat.currentChat;

export const selectCurrentChatInfo = (state: RootState) => {
  return state.chat.chatsInfo?.find(
    (v) => v.id == state.chat.currentChat?.withUser,
  );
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
        if (res.success) dispatch(setChatsInfo(res.data));
        else dispatch(setError(error));
      })
      .catch(() => dispatch(setError(error)));
  };
};

export const loadChat = (chatID: ID): AppThunk => {
  return async (dispatch) => {
    try {
      const messagesResp = await apiClient.get("/chat/messages", {
        params: {
          chat_id: chatID,
          since: 0,
        },
      });

      const attachmentsResp = await apiClient.get("/chat/attachments", {
        params: {
          chat_id: chatID,
        },
      });

      const messages = MessageArraySchema.parse(messagesResp.data);
      const attachments = AttachmentArraySchema.parse(attachmentsResp.data);

      dispatch(setChatData({ messages: messages, attachments: attachments }));
    } catch (error) {
      console.log(error);
      dispatch(setError("Could not load messages for this chat"));
    }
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
  return async (dispatch) => {
    try {
      const res = MessageAnnouncementSchema.parse(JSON.parse(data as string));

      if (res.announcement_type === "message/put") {
        dispatch(putMessage({ message: res.message, attachments: [] }));
      } else if (res.announcement_type === "message/delete") {
        dispatch(deleteMessage(res.message));
      } else if (res.announcement_type === "message/attachment") {
        dispatch(addAttachment(res.attachment));
      }
    } catch (error) {
      console.log(error);
      dispatch(setError("Could not load incoming messages"));
    }
  };
};

export const handleDeleteMessage = (message: Message): AppThunk => {
  return async (dispatch) => {
    const error = "Could not delete message";
    apiClient
      .post("/message/delete", {
        id: message.id,
        chat_id: message.chat_id,
      })
      .then(() =>
        dispatch(deleteMessage({ id: message.id, chat_id: message.chat_id })),
      )
      .catch(() => dispatch(setError(error)));
  };
};

export const handleEditMessage = (
  messageIndex: number,
  messageID: ID,
  newContent: string,
): AppThunk => {
  return async (dispatch) => {
    const error = "Could not edit message";
    apiClient
      .post("/message/edit", {
        id: messageID,
        content: newContent,
      })
      .then(() =>
        dispatch(
          editMessage({
            messageIndex: messageIndex,
            content: newContent,
          }),
        ),
      )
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
  setChatData,
  setChatsInfo,
  putMessage,
  deleteMessage,
  setCurrentChat,
  addAttachment,
  editMessage,
} = chatSlice.actions;

export default chatSlice.reducer;
