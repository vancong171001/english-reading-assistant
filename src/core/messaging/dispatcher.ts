import { AppMessage, AppResponse } from "./types";

// TODO: Implement central message routing dispatcher here

export async function dispatchMessage<TResponse>(
  message: AppMessage
): Promise<AppResponse<TResponse>> {
  // TODO: send message typed under dispatcher rules
  void message;
  return { success: false, error: "NOT_IMPLEMENTED" };
}
