"use client";

import { AxiosError } from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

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
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { SquarePlus } from "lucide-react";

import { useSession } from "@/hooks/use-session";
import apiClient from "@/lib/api/axios";

const formSchema = z.object({
  fullname: z
    .string()
    .min(1, {
      error: "Name must not be empty",
    })
    .max(50, {
      error: "Must be at most 50 characters long",
    }),
  username: z
    .string()
    .startsWith("@", {
      error: "Username must start with @",
    })
    .min(2, {
      error: "Username cannot be empty",
    })
    .max(50, {
      error: "Must be at most 50 characters long",
    }),
  email: z
    .email({
      error: "Invalid email address",
    })
    .max(50, {
      error: "Must be at most 50 characters long",
    }),
  password: z.string().min(8, {
    error: "Must be at least 8 characters long",
  }),
});

export default function Page() {
  const router = useRouter();
  const session = useSession();
  const [error, setError] = useState("");

  useEffect(() => {
    if (session && session.authorized) {
      router.push("/");
    }
  }, [session, router]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullname: "",
      username: "",
      email: "",
      password: "",
    },
  });

  const onRegister = useCallback(
    async (values: z.infer<typeof formSchema>) => {
      await apiClient
        .post("/auth/register", values)
        .then(() => {
          setError("");
          router.push("/");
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
    <Dialog open={true}>
      <Form {...form}>
        <form className="">
          <DialogTrigger asChild></DialogTrigger>
          <DialogContent className="w-full font-mono" showCloseButton={false}>
            <DialogHeader className="pb-10">
              <DialogTitle>Register</DialogTitle>
              <Link
                href="/login"
                className="text-muted-foreground text-sm hover:underline"
              >
                Click here to login instead
              </Link>
              <DialogDescription></DialogDescription>
            </DialogHeader>
            <div className="grid gap-4">
              <FormField
                control={form.control}
                name="fullname"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your name</FormLabel>
                    <FormControl>
                      <Input placeholder="John Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input placeholder="@cooluser" {...field} />
                    </FormControl>
                    <FormDescription>Username of your choice</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="myemail@mail.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {error ? (
              <span className="text-normal text-destructive">{error}</span>
            ) : null}
            <div className="flex flex-col space-y-2 py-4">
              <Button
                variant="outline"
                className="p-0"
                disabled={form.formState.isSubmitting}
                onClick={form.handleSubmit(onRegister)}
              >
                <SquarePlus className="h-8 w-8" />
                Create Account
              </Button>
            </div>
            <DialogFooter className="text-muted-foreground flex flex-row justify-start sm:justify-start">
              <span className="text-xs">Create an account</span>
              {form.formState.isSubmitting && <Spinner />}
            </DialogFooter>
          </DialogContent>
        </form>
      </Form>
    </Dialog>
  );
}
