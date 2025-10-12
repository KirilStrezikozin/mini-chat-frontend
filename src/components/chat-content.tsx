import { cn } from "@/lib/utils";
import { ChatProfileDialog } from "./chat-profile-dialog";
import MessageInput from "./message-input";
import { PaneItem } from "./pane";
import {
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "./ui/item";

import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import {
  loadChatMessages,
  selectActiveChat,
  selectActiveChatMessages,
  selectUser,
} from "@/lib/features/chat/slice";
import { useEffect, useRef } from "react";
import Scrollable from "./scrollable";

export function MessageArea() {
  const user = useAppSelector(selectUser);
  const activeChat = useAppSelector(selectActiveChat);
  const activeChatMessages = useAppSelector(selectActiveChatMessages);
  const dispatch = useAppDispatch();

  const lastMessageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    lastMessageRef.current?.scrollIntoView({ behavior: "instant" });
    if (activeChatMessages || !activeChat) return;
    dispatch(loadChatMessages(activeChat.chat_id));
  }, [dispatch, activeChat, activeChatMessages]);

  return activeChat && user ? (
    <ItemContent>
      <Scrollable className="flex flex-col space-y-8 p-2">
        {activeChatMessages?.map((message) => {
          const iAmSender = activeChat.id !== message.sender_id;
          return (
            <div
              className="hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50 flex flex-col p-4"
              key={message.id}
              ref={lastMessageRef}
            >
              <div
                className={cn(
                  "flex flex-row space-x-4",
                  iAmSender ? "justify-end" : "",
                )}
              >
                <span className="font-semibold">
                  {iAmSender ? user.username : activeChat.username}
                </span>
                <span className="text-muted-foreground text-sm">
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
                  "flex flex-row py-2",
                  iAmSender ? "justify-end" : "",
                )}
              >
                {message.content}
              </div>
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
  const activeChat = useAppSelector(selectActiveChat);

  if (!activeChat) {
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
        <ItemContent className="flex flex-row items-center space-x-4">
          <ItemTitle className="text-lg">{activeChat.fullname}</ItemTitle>
          <ItemDescription>{activeChat.username}</ItemDescription>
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
