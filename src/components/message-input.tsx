import { Plus } from "lucide-react";
import { TextInput } from "./text-input";
import { Button } from "./ui/button";
import { ItemActions, ItemContent } from "./ui/item";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

import { useAppSelector } from "@/hooks/redux";
import { selectActiveChat } from "@/lib/features/chat/slice";

export default function MessageInput() {
  const activeChat = useAppSelector(selectActiveChat);

  return (
    <>
      <ItemContent className="flex h-full flex-row justify-items-stretch">
        <TextInput
          className="h-full text-lg font-medium"
          /* Active chat should be defined. */
          placeholder={
            activeChat ? "Message " + activeChat.username : "Type a message"
          }
        />
      </ItemContent>
      <ItemActions className="flex h-full flex-col">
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
      </ItemActions>
    </>
  );
}
