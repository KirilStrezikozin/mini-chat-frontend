import { AxiosError } from "axios";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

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
import { LogOut, Settings, SquareX } from "lucide-react";
import { Spinner } from "./ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

import apiClient from "@/lib/api/axios";

import { useAppSelector } from "@/hooks/redux";
import { selectUser } from "@/lib/features/chat/slice";

export function AccountSettingsDialog() {
  const router = useRouter();
  const [accountActionPending, setAccountActionPending] = useState(false);
  const [error, setError] = useState("");

  const user = useAppSelector(selectUser);

  const handleLogout = useCallback(async () => {
    setAccountActionPending(true);
    await apiClient
      .post("auth/logout")
      .then(() => {
        setError("");
        router.push("/login");
      })
      .catch((error) => {
        if (error instanceof AxiosError && error.response?.data.detail) {
          setError(error.response.data.detail);
        } else {
          setError("An error occurred, try again later");
        }
      });
    setAccountActionPending(false);
  }, [router]);

  return (
    <Dialog>
      <form className="h-full w-full">
        <DialogTrigger asChild>
          <Button variant="outline" className="p-0">
            <Settings className="h-8 w-8" />
          </Button>
        </DialogTrigger>
        <DialogContent className="w-full font-mono" showCloseButton={false}>
          <DialogHeader className="pt-50 pb-10">
            <DialogTitle>{user ? user.fullname : "Loading..."}</DialogTitle>
            <DialogDescription>
              {user ? user.username : "Loading..."}
            </DialogDescription>
          </DialogHeader>
          {error ? (
            <span className="text-normal text-destructive">{error}</span>
          ) : null}
          <div className="flex flex-col space-y-2 py-2">
            <Button
              variant="outline"
              className="p-0"
              onClick={handleLogout}
              disabled={accountActionPending}
            >
              <LogOut className="h-8 w-8" />
              Logout
            </Button>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="destructive"
                  className="p-0"
                  onClick={() => console.log("down")}
                  disabled={accountActionPending}
                >
                  <SquareX className="h-8 w-8" />
                  Delete Account
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Are you sure?</p>
              </TooltipContent>
            </Tooltip>
          </div>
          <DialogFooter className="text-muted-foreground flex flex-row justify-start sm:justify-start">
            <span className="text-xs">Account and settings</span>
            {(!user || accountActionPending) && <Spinner />}
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
}
