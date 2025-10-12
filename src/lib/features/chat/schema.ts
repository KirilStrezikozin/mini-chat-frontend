import * as z from "zod";

export const IDSchema = z.uuidv4();

export const FullNameSchema = z
  .string()
  .min(1, {
    error: "Name must not be empty",
  })
  .max(50, {
    error: "Must be at most 50 characters long",
  });

export const UserNameSchema = z
  .string()
  .startsWith("@", {
    error: "Username must start with @",
  })
  .min(2, {
    error: "Username cannot be empty",
  })
  .max(50, {
    error: "Must be at most 50 characters long",
  });

export const EmailSchema = z
  .email({
    error: "Invalid email address",
  })
  .max(50, {
    error: "Must be at most 50 characters long",
  });

export const UserSchema = z.object({
  fullname: FullNameSchema,
  username: UserNameSchema,
  email: EmailSchema,
});

export type User = z.infer<typeof UserSchema>;

export const ChatSearchResultsSchema = z
  .object({
    id: IDSchema,
    fullname: FullNameSchema,
    username: UserNameSchema,
  })
  .array();

export type ChatSearchResults = z.infer<typeof ChatSearchResultsSchema>;

export const ChatSchema = z.object({
  id: IDSchema,
  withUserId: IDSchema,
  fullname: FullNameSchema,
  username: UserNameSchema,
});

export type Chat = z.infer<typeof ChatSchema>;
