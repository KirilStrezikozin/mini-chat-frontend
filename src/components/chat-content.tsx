import { useCallback, useEffect, useRef, useState } from "react";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { ChatProfileDialog } from "./chat-profile-dialog";
import MessageInput from "./message-input";
import { PaneItem } from "./pane";
import Scrollable from "./scrollable";
import {
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "./ui/item";

import { cn } from "@/lib/utils";

import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import apiClient from "@/lib/api/axios";
import { ID } from "@/lib/features/chat/schema";
import {
  handleDeleteMessage,
  handleEditMessage,
  loadChat,
  selectCurrentChat,
  selectCurrentChatInfo,
  selectUser,
} from "@/lib/features/chat/slice";
import Link from "next/link";
import { TextInput } from "./text-input";
import { Button } from "./ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

export function MessageArea() {
  const user = useAppSelector(selectUser);
  const currentChatInfo = useAppSelector(selectCurrentChatInfo);
  const currentChatData = useAppSelector(selectCurrentChat);

  const dispatch = useAppDispatch();

  const lastMessageRef = useRef<HTMLDivElement>(null);
  const editMessageInputRef = useRef<HTMLTextAreaElement>(null);
  const [editMessageID, setEditMessageID] = useState<ID | undefined>();

  useEffect(() => {
    if (!currentChatInfo) return;
    dispatch(loadChat(currentChatInfo.chat_id));
  }, [dispatch, currentChatInfo]);

  useEffect(() => {
    lastMessageRef.current?.scrollIntoView({ behavior: "instant" });
  }, [currentChatData]);

  const handleEditMessageCallback = useCallback(
    (messageIndex: number, messageID: ID) => {
      if (
        !editMessageInputRef.current ||
        !/\S/.test(editMessageInputRef.current.value)
      )
        return;
      dispatch(
        handleEditMessage(
          messageIndex,
          messageID,
          editMessageInputRef.current.value,
        ),
      );
      setEditMessageID(undefined);
    },
    [dispatch, editMessageInputRef],
  );

  return currentChatInfo && user ? (
    <ItemContent>
      <Scrollable className="flex flex-col space-y-8 p-2">
        {currentChatData?.messages.map((message, messageIndex) => {
          const iAmSender = currentChatInfo.id !== message.sender_id;
          const attachments = currentChatData.attachments.filter(
            (v) => v.message_id === message.id,
          );
          return (
            <div
              className={cn(
                "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50 flex flex-col p-4 text-base",
              )}
              key={message.id}
              ref={lastMessageRef}
            >
              <ContextMenu>
                <ContextMenuTrigger>
                  <div
                    className={cn(
                      "flex flex-row items-center space-x-4",
                      iAmSender ? "justify-end" : "",
                    )}
                  >
                    <span className="font-semibold">
                      {iAmSender ? user.username : currentChatInfo.username}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      {new Date(message.timestamp).toLocaleString(undefined, {
                        year: "2-digit",
                        month: "2-digit",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <div
                    className={cn(
                      "flex w-full flex-row py-2 whitespace-pre-line",
                      iAmSender ? "justify-end text-right" : "",
                      editMessageID === message.id
                        ? "my-2 border px-4 py-8"
                        : "",
                    )}
                  >
                    {editMessageID === message.id ? (
                      <TextInput
                        className="scrollbar-hide h-full max-h-120 px-0 font-medium"
                        placeholder={
                          currentChatInfo
                            ? "Message " + currentChatInfo.username
                            : "Type a message"
                        }
                        defaultValue={message.content}
                        ref={editMessageInputRef}
                        onKeyDown={async (e) => {
                          if (e.code === "Escape") {
                            setEditMessageID(undefined);
                          } else if (e.code === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleEditMessageCallback(messageIndex, message.id);
                          }
                        }}
                      />
                    ) : (
                      message.content
                    )}
                  </div>
                </ContextMenuTrigger>
                {iAmSender && editMessageID !== message.id ? (
                  <ContextMenuContent>
                    <ContextMenuItem
                      onClick={() => setEditMessageID(message.id)}
                    >
                      Edit
                    </ContextMenuItem>
                    <ContextMenuItem
                      onClick={() => dispatch(handleDeleteMessage(message))}
                    >
                      Delete
                    </ContextMenuItem>
                  </ContextMenuContent>
                ) : null}
              </ContextMenu>
              {editMessageID === message.id && (
                <div className="flex flex-row justify-end gap-2 pb-4">
                  <Button
                    variant="outline"
                    className="w-20"
                    onClick={() =>
                      handleEditMessageCallback(messageIndex, message.id)
                    }
                  >
                    Save
                  </Button>
                  <Button
                    variant="outline"
                    className="w-20"
                    onClick={() => setEditMessageID(undefined)}
                  >
                    Cancel
                  </Button>
                </div>
              )}
              {attachments && attachments.length > 0 ? (
                <div
                  className={cn(
                    "flex flex-wrap gap-4 pb-2",
                    iAmSender ? "justify-end text-right" : "",
                  )}
                >
                  {attachments.map((attachment) => (
                    <Tooltip key={attachment.id}>
                      <TooltipTrigger asChild>
                        <Link
                          href={
                            apiClient.getUri() +
                            `/attachment?id=${attachment.id}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-foreground text-base hover:underline"
                        >
                          {attachment.filename}
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Open?</p>
                      </TooltipContent>
                    </Tooltip>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </Scrollable>
    </ItemContent>
  ) : null;
}

export function ChatContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const currentChatInfo = useAppSelector(selectCurrentChatInfo);

  if (!currentChatInfo) {
    return (
      <div
        className={cn(
          "flex h-full flex-col justify-between justify-items-stretch",
          className,
        )}
        {...props}
      >
        <PaneItem justify="stretch" hint="chat">
          <ItemContent className="flex flex-col items-center space-x-4">
            <ItemTitle className="text-lg">No chat selected</ItemTitle>
            <ItemDescription>Pick one from the left sidebar</ItemDescription>
          </ItemContent>
          <ItemActions></ItemActions>
        </PaneItem>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex h-full flex-col justify-between justify-items-stretch",
        className,
      )}
      {...props}
    >
      <PaneItem justify="start" hint="chat">
        <ItemContent className="flex flex-row items-end space-x-4">
          <ItemTitle className="text-lg">{currentChatInfo.fullname}</ItemTitle>
          <ItemDescription className="text-base">
            {currentChatInfo.username}
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <ChatProfileDialog />
        </ItemActions>
      </PaneItem>
      <PaneItem justify="stretch">
        <MessageArea />
      </PaneItem>
      <PaneItem
        justify="end"
        hint="input"
        className="align-start flex max-h-120 flex-col"
        itemClassName="h-max md:h-max min-h-24"
      >
        <MessageInput />
      </PaneItem>
    </div>
  );
}
