import { useCallback, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  ChatSchema,
  ChatSearchResult,
  ChatSearchResultArraySchema,
  ID,
  UserNameSchema,
} from "@/lib/features/chat/schema";
import Scrollable from "./scrollable";
import { Spinner } from "./ui/spinner";

import { cn } from "@/lib/utils";

import apiClient from "@/lib/api/axios";

import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import {
  addChat,
  selectChatsInfo,
  setCurrentChat,
  setError,
} from "@/lib/features/chat/slice";

interface ChatSearchState {
  currentSearch?: string;
  newSearch?: string;
}

export function ChatSearchDialog() {
  const [searchResults, setSearchResults] = useState<ChatSearchResult[]>([]);
  const [searchState, setSearchState] = useState<ChatSearchState>();
  const [loadingChatWithUserID, setLoadingChatWithUserID] = useState<
    ID | undefined
  >(undefined);

  const chats = useAppSelector(selectChatsInfo);
  const dispatch = useAppDispatch();

  const handleSearch = useCallback(
    (search?: string) => {
      if (searchState?.currentSearch) {
        if (search && search !== searchState.currentSearch) {
          setSearchState({
            ...searchState,
            newSearch: search,
          });
        }
        return;
      }

      if (!search) return;

      setSearchState({
        ...searchState,
        currentSearch: search,
      });

      const by = UserNameSchema.safeParse(search).success
        ? "username"
        : "fullname";
      const delayByMs = 500;

      setTimeout(() => {
        apiClient
          .get(`chat/search/${by}`, {
            params: {
              contains: search,
              count: undefined, // TODO: paginate
            },
          })
          .then((resp) => {
            const parseRes = ChatSearchResultArraySchema.safeParse(resp.data);
            if (parseRes.success) {
              setSearchResults(parseRes.data);
            }
          })
          .catch(() => {})
          .finally(() => {
            setSearchState({
              ...searchState,
              currentSearch: undefined,
            });
            setTimeout(() => handleSearch(undefined), delayByMs);
          });
      }, delayByMs);
    },
    [searchState],
  );

  const selectChat = useCallback(
    (searchResult: ChatSearchResult) => {
      if (loadingChatWithUserID !== undefined) return;
      else {
        const chat = chats?.find((chat) => chat.id === searchResult.id);
        if (chat) {
          dispatch(
            setCurrentChat({ chatID: chat.chat_id, withUser: searchResult.id }),
          );
          return;
        }
      }

      setLoadingChatWithUserID(searchResult.id);
      apiClient
        .get("chat/new", {
          params: {
            with_user_id: searchResult.id,
          },
        })
        .then((resp) => {
          const res = ChatSchema.safeParse(resp.data);
          if (!res.success) return;
          dispatch(
            addChat({
              chat_id: res.data.id,
              id: searchResult.id,
              fullname: searchResult.fullname,
              username: searchResult.username,
            }),
          );
        })
        .catch(() => dispatch(setError("Could not add a chat")))
        .finally(() => setLoadingChatWithUserID(undefined));
    },
    [chats, dispatch, loadingChatWithUserID],
  );

  return (
    <Dialog>
      <form className="h-full w-full">
        <DialogTrigger asChild>
          <Button
            variant="outline"
            className="text-muted-foreground h-full w-full border-none"
          >
            Find or start a new chat
          </Button>
        </DialogTrigger>
        <DialogContent className="w-full font-mono" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>
              <Input
                className="h-18 font-medium sm:text-2xl"
                placeholder="Search by @username or name"
                onChange={(e) => handleSearch(e.target.value)}
              />
            </DialogTitle>
            <DialogDescription></DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Scrollable className="relative h-80 px-2">
              <div className="flex flex-col items-center space-y-2 py-4">
                {searchResults.length ? (
                  searchResults.map((searchResult) => (
                    <DialogClose
                      key={searchResult.id}
                      className={cn(
                        "focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive inline-flex shrink-0 items-center justify-center gap-2 text-sm font-medium whitespace-nowrap transition-all transition-transform duration-100 outline-none focus-visible:ring-[3px] active:translate-y-[2px] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
                        "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
                        "h-9 px-4 py-2 has-[>svg]:px-3",
                        "flex h-full w-full flex-row justify-start border py-6",
                      )}
                      onClick={() => selectChat(searchResult)}
                      disabled={loadingChatWithUserID == searchResult.id}
                    >
                      {loadingChatWithUserID == searchResult.id && <Spinner />}
                      <span className="pr-2 text-lg">
                        {searchResult.fullname}
                      </span>
                      <span className="text-muted-foreground">
                        {searchResult.username}
                      </span>
                    </DialogClose>
                  ))
                ) : (
                  <span className="text-muted-foreground">No results</span>
                )}
              </div>
            </Scrollable>
          </div>
          <DialogFooter className="text-muted-foreground flex flex-row justify-start sm:justify-start">
            <span className="text-xs">Start with @ to search by username</span>
            {Boolean(searchState?.currentSearch) && <Spinner />}
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
}
