import * as z from "zod";

export const IDSchema = z.uuidv4();
export const UserIDSchema = IDSchema;

export type ID = z.infer<typeof IDSchema>;
export type UserID = ID;
export type ChatID = ID;
export type MessageID = ID;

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

export const PasswordSchema = z.string().min(8, {
  error: "Must be at least 8 characters long",
});

export const UserSchema = z.object({
  fullname: FullNameSchema,
  username: UserNameSchema,
  email: EmailSchema,
});

export type User = z.infer<typeof UserSchema>;

export const ChatSchema = z.object({
  id: IDSchema,
});

export const ChatSearchResultSchema = z.object({
  id: UserIDSchema,
  fullname: FullNameSchema,
  username: UserNameSchema,
});

export const ChatSearchResultArraySchema = ChatSearchResultSchema.array();

export type ChatSearchResult = z.infer<typeof ChatSearchResultSchema>;

export const ChatInfoSchema = z.object({
  chat_id: IDSchema,
  id: UserIDSchema /* Chat with user with this id. */,
  fullname: FullNameSchema,
  username: UserNameSchema,
});

export type ChatInfo = z.infer<typeof ChatInfoSchema>;

export const ChatInfoArraySchema = ChatInfoSchema.array();

export type ChatInfoArray = z.infer<typeof ChatInfoArraySchema>;

export const MessageSchema = z.object({
  chat_id: IDSchema,
  sender_id: IDSchema,
  id: UserIDSchema /* Sender ID. */,
  content: z.string().max(5000),
  timestamp: z.iso.datetime({ local: true }),
});

export type Message = z.infer<typeof MessageSchema>;

export const MessageArraySchema = MessageSchema.array();

export type MessageArray = z.infer<typeof MessageArraySchema>;

export const AttachmentSchema = z.object({
  id: IDSchema,
  message_id: IDSchema,
  content_type: z.string(),
  filename: z.string(),
  timestamp: z.iso.datetime({ local: true }),
});

export type Attachment = z.infer<typeof AttachmentSchema>;

export const AttachmentArraySchema = AttachmentSchema.array();

export type AttachmentArray = z.infer<typeof AttachmentArraySchema>;

export const PresignedAttachmentSchema = z.object({
  url: z.url(),
  allowed_method: z.literal("put", "get"),
  attachment: AttachmentSchema,
});

export const MessageAnnouncementSchema = z
  .object({
    announcement_type: z.literal("message/put"),
    message: MessageSchema,
  })
  .or(
    z.object({
      announcement_type: z.literal("message/delete"),
      message: MessageSchema.pick({ chat_id: true, id: true }),
    }),
  )
  .or(
    z.object({
      announcement_type: z.literal("message/attachment"),
      attachment: AttachmentSchema,
    }),
  );
