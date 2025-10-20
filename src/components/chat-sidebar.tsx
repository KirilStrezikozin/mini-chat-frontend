import { useEffect } from "react";

import { cn } from "@/lib/utils";
import { AccountSettingsDialog } from "./account-settings-dialog";
import { ChatSearchDialog } from "./chat-search-dialog";
import { PaneItem } from "./pane";
import Scrollable from "./scrollable";
import { Button } from "./ui/button";
import {
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "./ui/item";
import { Spinner } from "./ui/spinner";

import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import {
  loadChats,
  selectChatsInfo,
  selectCurrentChat,
  selectUser,
  setCurrentChat,
} from "@/lib/features/chat/slice";

export function ChatSearchbar() {
  return null;
}

export function ChatSidebar({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const user = useAppSelector(selectUser);
  const chats = useAppSelector(selectChatsInfo);
  const currentChat = useAppSelector(selectCurrentChat);

  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(loadChats());
  }, [dispatch]);

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col justify-between justify-items-stretch",
        className,
      )}
      {...props}
    >
      <PaneItem
        justify="start"
        hint="search"
        itemClassName="grid justify-items-stretch"
        className="h-18 md:h-24"
      >
        <ChatSearchDialog />
      </PaneItem>
      <PaneItem justify="stretch" hint="chats">
        <ItemContent>
          <Scrollable className="px-2">
            <div className="flex flex-col items-center space-y-2 py-4">
              {chats ? (
                chats.length ? (
                  chats.map((chatInfo) => (
                    <Button
                      key={chatInfo.chat_id}
                      variant="ghost"
                      className={cn(
                        "flex h-full w-full flex-row justify-start overflow-hidden border py-6",
                        chatInfo.id == currentChat?.withUser
                          ? "bg-accent text-accent-foreground dark:bg-accent/50"
                          : "",
                      )}
                      onClick={() =>
                        dispatch(
                          setCurrentChat({
                            chatID: chatInfo.chat_id,
                            withUser: chatInfo.id,
                          }),
                        )
                      }
                    >
                      <span className="pr-2">{chatInfo.fullname}</span>
                      <span className="text-muted-foreground">
                        {chatInfo.username}
                      </span>
                    </Button>
                  ))
                ) : (
                  <span className="text-muted-foreground">No chats</span>
                )
              ) : (
                <div className="pt-4">
                  <Spinner />
                </div>
              )}
            </div>
          </Scrollable>
        </ItemContent>
      </PaneItem>
      <PaneItem justify="end" hint="user" className="h-18 md:h-24">
        <ItemContent>
          {user ? (
            <>
              <ItemTitle className="text-lg">{user?.fullname}</ItemTitle>
              <ItemDescription>{user?.username}</ItemDescription>
            </>
          ) : (
            <Spinner />
          )}
        </ItemContent>
        <ItemActions>
          <AccountSettingsDialog />
        </ItemActions>
      </PaneItem>
    </div>
  );
}
