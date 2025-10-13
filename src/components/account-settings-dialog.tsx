import { AxiosError } from "axios";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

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
import {
  FullNameSchema,
  PasswordSchema,
  UserNameSchema,
} from "@/lib/features/chat/schema";
import { LogOut, Settings, SquareX } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import { Input } from "./ui/input";
import { Spinner } from "./ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

import apiClient from "@/lib/api/axios";

import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import {
  editFullName,
  editUserName,
  selectUser,
} from "@/lib/features/chat/slice";
import { ThemeToggle } from "./theme-toggle";

const userNameFormSchema = z.object({
  username: UserNameSchema,
});

const fullNameFormSchema = z.object({
  fullname: FullNameSchema,
});

const deleteAccountFormSchema = z.object({
  password: PasswordSchema,
});

export function EditProfileForms() {
  const [error, setError] = useState("");
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);

  const userNameForm = useForm<z.infer<typeof userNameFormSchema>>({
    resolver: zodResolver(userNameFormSchema),
    defaultValues: {
      username: user?.username,
    },
  });

  const fullNameForm = useForm<z.infer<typeof fullNameFormSchema>>({
    resolver: zodResolver(fullNameFormSchema),
    defaultValues: {
      fullname: user?.fullname,
    },
  });

  const handleChangeUserName = useCallback(
    async (values: z.infer<typeof userNameFormSchema>) => {
      await apiClient
        .post("/user/edit/username", {
          username: values.username,
        })
        .then(() => {
          setError("");
          dispatch(editUserName(values.username));
        })
        .catch((error) => {
          if (error instanceof AxiosError && error.response?.data.detail) {
            setError(error.response.data.detail);
          } else {
            setError("An error occurred, try again later");
          }
        });
    },
    [dispatch],
  );

  const handleChangeFullName = useCallback(
    async (values: z.infer<typeof fullNameFormSchema>) => {
      await apiClient
        .post("/user/edit/fullname", {
          fullname: values.fullname,
        })
        .then(() => {
          setError("");
          dispatch(editFullName(values.fullname));
        })
        .catch((error) => {
          if (error instanceof AxiosError && error.response?.data.detail) {
            setError(error.response.data.detail);
          } else {
            setError("An error occurred, try again later");
          }
        });
    },
    [dispatch],
  );

  return (
    <div className="flex w-full flex-col space-y-4 py-8">
      <Form {...fullNameForm}>
        <form className="align-center flex flex-row">
          <FormField
            control={fullNameForm.control}
            name="fullname"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel>Change your name</FormLabel>
                <div className="align-center flex w-full flex-row justify-items-stretch space-x-2">
                  <FormControl className="justify-self-stretch">
                    <Input placeholder="John Doe" {...field} />
                  </FormControl>
                  <Button
                    variant="outline"
                    className="flex-1 justify-self-end"
                    disabled={fullNameForm.formState.isSubmitting}
                    onClick={fullNameForm.handleSubmit(handleChangeFullName)}
                  >
                    {fullNameForm.formState.isSubmitting && <Spinner />}
                    Save
                  </Button>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        </form>
      </Form>
      <Form {...userNameForm}>
        <form className="align-center flex flex-row">
          <FormField
            control={userNameForm.control}
            name="username"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel>Change username</FormLabel>
                <div className="align-center flex w-full flex-row justify-items-stretch space-x-2">
                  <FormControl className="justify-self-stretch">
                    <Input placeholder="@cooluser" {...field} />
                  </FormControl>
                  <Button
                    variant="outline"
                    className="flex-1 justify-self-end"
                    disabled={userNameForm.formState.isSubmitting}
                    onClick={userNameForm.handleSubmit(handleChangeUserName)}
                  >
                    Save
                    {userNameForm.formState.isSubmitting && <Spinner />}
                  </Button>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        </form>
      </Form>
      {error ? (
        <span className="text-normal text-destructive">{error}</span>
      ) : null}
    </div>
  );
}

export function DeleteAccountForm() {
  const [error, setError] = useState("");
  const router = useRouter();

  const deleteAccountForm = useForm<z.infer<typeof deleteAccountFormSchema>>({
    resolver: zodResolver(deleteAccountFormSchema),
    defaultValues: {
      password: "",
    },
  });

  const handleDeleteAccount = useCallback(
    async (values: z.infer<typeof deleteAccountFormSchema>) => {
      await apiClient
        .post("/auth/delete-account", {
          password: values.password,
        })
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
    },
    [router],
  );

  return (
    <div className="flex w-full flex-col space-y-4 py-8">
      <Form {...deleteAccountForm}>
        <form className="flex h-full w-full flex-col space-y-2">
          <FormField
            control={deleteAccountForm.control}
            name="password"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel>Enter your password</FormLabel>
                <div className="align-center flex w-full flex-row justify-items-stretch space-x-2">
                  <FormControl className="justify-self-stretch">
                    <Input type="password" {...field} />
                  </FormControl>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button
            variant="destructive"
            className="w-full p-0"
            disabled={deleteAccountForm.formState.isSubmitting}
            onClick={deleteAccountForm.handleSubmit(handleDeleteAccount)}
          >
            {deleteAccountForm.formState.isSubmitting ? (
              <Spinner />
            ) : (
              <SquareX className="h-8 w-8" />
            )}
            Delete Account
          </Button>
        </form>
      </Form>
      {error ? (
        <span className="text-normal text-destructive">{error}</span>
      ) : null}
    </div>
  );
}

export function AccountSettingsDialog() {
  const router = useRouter();
  const [accountActionPending, setAccountActionPending] = useState(false);
  const [error, setError] = useState("");
  const [confirmDeletion, setConfirmDeletion] = useState(false);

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
          <EditProfileForms />
          <div className="flex flex-col space-y-2 py-2">
            <ThemeToggle />
            <Button
              variant="outline"
              className="p-0"
              onClick={handleLogout}
              disabled={accountActionPending}
            >
              <LogOut className="h-8 w-8" />
              Logout
            </Button>
            {confirmDeletion ? (
              <DeleteAccountForm />
            ) : (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="destructive"
                    className="p-0"
                    onClick={() => setConfirmDeletion(true)}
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
            )}
          </div>
          <DialogFooter className="text-muted-foreground flex flex-row justify-start sm:justify-start">
            <span className="text-xs">Your account and profile</span>
            {(!user || accountActionPending) && <Spinner />}
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
}
