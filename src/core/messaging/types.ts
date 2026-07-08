// TODO: Define all typed messaging contracts (discriminated unions) here

export type MessageType =
  | "TRANSLATE_WORD"
  | "SAVE_WORD"
  | "DELETE_WORD"
  | "START_FLASHCARD_SESSION"
  | "SUMMARIZE_PASSAGE";

export interface AppMessage<T = unknown> {
  type: MessageType;
  payload: T;
}

export interface AppResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
