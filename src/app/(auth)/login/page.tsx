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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { LogIn } from "lucide-react";

import { useSession } from "@/hooks/use-session";
import apiClient from "@/lib/api/axios";

const formSchema = z
  .object({
    usernameOrEmail: z.string().max(50, {
      error: "Cannot be longer than 50 characters",
    }),
    password: z.string().min(8, {
      error: "Must be at least 8 characters long",
    }),
  })
  .superRefine((values, ctx) => {
    const id = values.usernameOrEmail;

    if (!id.startsWith("@") && !z.email().safeParse(id).success) {
      ctx.addIssue({
        code: "custom",
        message: "Invalid email address",
        input: values,
        continue: false,
        path: ["usernameOrEmail"],
      });
    }

    if (id.startsWith("@") && id.length < 2) {
      ctx.addIssue({
        code: "custom",
        message: "Username cannot be empty",
        input: values,
        continue: false,
        path: ["usernameOrEmail"],
      });
    }
  });

const formTransform = (values: z.infer<typeof formSchema>) => {
  if (values.usernameOrEmail.startsWith("@")) {
    return {
      username: values.usernameOrEmail,
      password: values.password,
    };
  }
  return {
    email: values.usernameOrEmail,
    password: values.password,
  };
};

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
      usernameOrEmail: "",
      password: "",
    },
  });

  const onLogin = useCallback(
    async (values: z.infer<typeof formSchema>) => {
      const data = formTransform(values);
      await apiClient
        .post("/auth/login", data)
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
        <form className="h-full w-full">
          <DialogTrigger asChild></DialogTrigger>
          <DialogContent className="w-full font-mono" showCloseButton={false}>
            <DialogHeader className="pb-10">
              <DialogTitle>Login</DialogTitle>
              <Link
                href="/register"
                className="text-muted-foreground text-sm hover:underline"
              >
                Click here to register instead
              </Link>
              <DialogDescription></DialogDescription>
            </DialogHeader>
            <div className="grid gap-4">
              <FormField
                control={form.control}
                name="usernameOrEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username or email</FormLabel>
                    <FormControl>
                      <Input placeholder="@myusername" {...field} />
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
                onClick={form.handleSubmit(onLogin)}
              >
                <LogIn className="h-8 w-8" />
                Login
              </Button>
            </div>
            <DialogFooter className="text-muted-foreground flex flex-row justify-start sm:justify-start">
              <span className="text-xs">Login to your account</span>
              {form.formState.isSubmitting && <Spinner />}
            </DialogFooter>
          </DialogContent>
        </form>
      </Form>
    </Dialog>
  );
}
