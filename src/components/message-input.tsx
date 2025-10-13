import { useCallback, useRef, useState } from "react";

import { Plus, SendHorizonal } from "lucide-react";
import { TextInput } from "./text-input";
import { Button } from "./ui/button";
import { ItemContent } from "./ui/item";
import { Spinner } from "./ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

import apiClient from "@/lib/api/axios";

import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import {
  MessageSchema,
  PresignedAttachmentSchema,
} from "@/lib/features/chat/schema";
import {
  putMessage,
  selectCurrentChatInfo,
  setError,
} from "@/lib/features/chat/slice";
import axios from "axios";

export default function MessageInput() {
  const [sending, setSending] = useState(false);
  const currentChatInfo = useAppSelector(selectCurrentChatInfo);
  const dispatch = useAppDispatch();

  const inputRef = useRef<HTMLTextAreaElement>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const handleSend = useCallback(async () => {
    if (
      !inputRef.current ||
      !currentChatInfo ||
      sending ||
      !/\S/.test(inputRef.current.value)
    )
      return;

    setSending(true);

    try {
      const resp = await apiClient.post("/chat/send", {
        content: inputRef.current.value,
        chat_id: currentChatInfo.chat_id,
      });

      const message = MessageSchema.parse(resp.data);

      console.log(selectedFiles);
      const attachments = await Promise.all(
        selectedFiles.map(async (file) => {
          const resp = await apiClient.post("/message/attachment", {
            message_id: message.id,
            content_type: file.type,
            filename: file.name,
          });

          const res = PresignedAttachmentSchema.parse(resp.data);

          await axios.put(res.url, file, {
            headers: { "Content-Type": file.type },
          });

          return res.attachment;
        }),
      );

      // TODO: fetch attachments for all loaded messages on chat change.

      dispatch(putMessage({ message: message, attachments: attachments }));
      inputRef.current!.value = "";
    } catch (error) {
      console.log(error);
      dispatch(setError("Could not send a message"));
    }

    setSelectedFiles([]);
    setSending(false);

    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, [currentChatInfo, dispatch, selectedFiles]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    console.log(files);
    if (!files) return;

    setSelectedFiles((prev) => {
      const existing = new Set(prev.map((f) => f.name));
      const newFiles = Array.from(files).filter((f) => !existing.has(f.name));
      return [...prev, ...newFiles];
    });
  };

  const removeFile = useCallback(
    (name: string) => {
      const newFiles = Array.from(selectedFiles).filter((f) => f.name !== name);
      setSelectedFiles([...newFiles]);
    },
    [selectedFiles],
  );

  return (
    <ItemContent className="flex h-full flex-row justify-items-stretch pr-25">
      <div className="flex w-full flex-col">
        {selectedFiles.length > 0 ? (
          <div className="flex flex-wrap gap-4 pb-2">
            <span className="text-base">Attachments:</span>
            {selectedFiles.map((file) => (
              <Tooltip key={file.name}>
                <TooltipTrigger asChild>
                  <span
                    className="text-muted-foreground hover:text-foreground text-base hover:underline"
                    onClick={() => removeFile(file.name)}
                  >
                    {file.name}
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Remove?</p>
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        ) : null}
        <TextInput
          className="scrollbar-hide h-full max-h-120 px-0 py-4 font-medium"
          placeholder={
            currentChatInfo
              ? "Message " + currentChatInfo.username
              : "Type a message"
          }
          onKeyDown={async (e) => {
            if (e.code === "Enter" && !e.shiftKey) {
              e.preventDefault();
              await handleSend();
            }
          }}
          ref={inputRef}
        />
      </div>
      <div className="absolute right-0 flex flex-row justify-end space-x-2 pr-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              className="p-0"
              onClick={() => fileInputRef.current?.click()}
            >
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
      <input
        type="file"
        multiple
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
      />
    </ItemContent>
  );
}
