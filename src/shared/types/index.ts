export type ISODateString = string;  // Full ISO-8601 — "2024-11-15T08:32:00.000Z"
export type DateString = string;     // Date only — "YYYY-MM-DD"

export type Result<T, E = string> =
  | { success: true; data: T }
  | { success: false; error: E };

export type AsyncState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: string };
