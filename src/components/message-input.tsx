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
  putMessage,
  selectActiveChat,
  setError,
} from "@/lib/features/chat/slice";

export default function MessageInput() {
  const [sending, setSending] = useState(false);
  const activeChat = useAppSelector(selectActiveChat);
  const dispatch = useAppDispatch();

  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = useCallback(async () => {
    if (
      !inputRef.current ||
      !activeChat ||
      sending ||
      !/\S/.test(inputRef.current.value)
    )
      return;

    setSending(true);
    const error = "Could not send a message";

    await apiClient
      .post("/chat/send", {
        content: inputRef.current.value,
        chat_id: activeChat.chat_id,
      })
      .then((resp) => {
        const res = MessageSchema.safeParse(resp.data);
        if (res.success) dispatch(putMessage(res.data));
        else dispatch(setError(error));
        inputRef.current!.value = "";
      })
      .catch(() => dispatch(setError(error)));

    setSending(false);

    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, [activeChat, dispatch]);

  return (
    <ItemContent className="flex h-full flex-row justify-items-stretch pr-25">
      <TextInput
        className="scrollbar-hide h-full max-h-120 px-0 py-4 font-medium"
        placeholder={
          activeChat ? "Message " + activeChat.username : "Type a message"
        }
        onKeyDown={async (e) => {
          if (e.code === "Enter" && !e.shiftKey) {
            e.preventDefault();
            await handleSend();
          }
        }}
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
          onClick={() => handleSend()}
          disabled={sending}
        >
          {sending ? <Spinner /> : <SendHorizonal className="h-8 w-8" />}
        </Button>
      </div>
    </ItemContent>
  );
}
