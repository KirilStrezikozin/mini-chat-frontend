import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { leaveChat, selectCurrentChatInfo } from "@/lib/features/chat/slice";
import { CircleUserRound, SquareX } from "lucide-react";

export function ChatProfileDialog() {
  const dispatch = useAppDispatch();
  const currentChatInfo = useAppSelector(selectCurrentChatInfo);

  if (!currentChatInfo) return null;

  return (
    <Dialog>
      <form className="h-full w-full">
        <DialogTrigger asChild>
          <Button variant="outline" className="p-0">
            <CircleUserRound className="h-8 w-8" />
          </Button>
        </DialogTrigger>
        <DialogContent className="w-full font-mono" showCloseButton={false}>
          <DialogHeader className="pt-50 pb-10">
            <DialogTitle>{currentChatInfo.fullname}</DialogTitle>
            <DialogDescription>{currentChatInfo.username}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col py-2">
            <Button
              variant="destructive"
              className="p-0"
              onClick={() =>
                dispatch(leaveChat(currentChatInfo.chat_id, currentChatInfo.id))
              }
            >
              <SquareX className="h-8 w-8" />
              Leave chat
            </Button>
          </div>
          <DialogFooter className="text-muted-foreground flex flex-row justify-start sm:justify-start">
            <span className="text-xs">Chat settings</span>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
}
