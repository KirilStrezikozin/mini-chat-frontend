import { useCallback, useRef, useState } from "react";

import { Plus, SendHorizonal } from "lucide-react";
import { TextInput } from "./text-input";
import { Button } from "./ui/button";
import { ItemContent } from "./ui/item";
import { Spinner } from "./ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

import apiClient from "@/lib/api/axios";

import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { MessageSchema } from "@/lib/features/chat/schema";
import {
  addMessage,
  selectActiveChat,
  selectMessageText,
  setError,
  setMessageText,
} from "@/lib/features/chat/slice";

export default function MessageInput() {
  const [sending, setSending] = useState(false);
  const activeChat = useAppSelector(selectActiveChat);
  const messageText = useAppSelector(selectMessageText);
  const dispatch = useAppDispatch();

  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = useCallback(async () => {
    if (!activeChat) return;
    setSending(true);

    const error = "Could not send a message";

    await apiClient
      .post("/chat/send", {
        content: messageText,
        chat_id: activeChat.chat_id,
      })
      .then((resp) => {
        const res = MessageSchema.safeParse(resp.data);
        if (res.success) dispatch(addMessage(res.data));
        else dispatch(setError(error));
        inputRef.current!.value = "";
      })
      .catch(() => dispatch(setError(error)));

    setSending(false);
  }, [activeChat, messageText, dispatch]);

  return (
    <ItemContent className="flex h-full flex-row justify-items-stretch pr-25">
      <TextInput
        className="scrollbar-hide h-full max-h-120 py-4 text-lg font-medium"
        placeholder={
          activeChat ? "Message " + activeChat.username : "Type a message"
        }
        defaultValue={messageText}
        onChange={(e) => dispatch(setMessageText(e.target.value))}
        ref={inputRef}
      />
      <div className="absolute right-0 flex flex-row justify-end space-x-2 pr-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" className="p-0">
              <Plus className="h-8 w-8" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Attach images and files</p>
          </TooltipContent>
        </Tooltip>
        <Button
          variant="outline"
          className="p-0"
          onClick={handleSend}
          disabled={sending || !/\S/.test(messageText)}
        >
          {sending ? <Spinner /> : <SendHorizonal className="h-8 w-8" />}
        </Button>
      </div>
    </ItemContent>
  );
}
