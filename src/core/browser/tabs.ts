// TODO: Wrap chrome.tabs here

export async function getActiveTab(): Promise<chrome.tabs.Tab | null> {
  // TODO: implement active tab query
  return null;
}

export async function sendMessageToTab<TPayload, TResponse>(
  tabId: number,
  type: string,
  payload: TPayload
): Promise<TResponse> {
  // TODO: implement tab messaging
  void tabId;
  void type;
  void payload;
  throw new Error("Not implemented");
}
