export class ChatWithUserExistsError extends Error {
  constructor() {
    super("Cannot add a new chat with this user, the chat already exists");
    this.name = "ChatWithUserExistsError";
  }
}

export class ChatNotFoundError extends Error {
  constructor() {
    super("Chat with this user does not exist");
    this.name = "ChatNotFoundError";
  }
}

export class MessageNotFoundError extends Error {
  constructor() {
    super("Message could not be not found");
    this.name = "MessageNotFoundError";
  }
}

export class UserNotLoadedError extends Error {
  constructor() {
    super("User data has not been loaded");
    this.name = "UserNotLoadedError";
  }
}
