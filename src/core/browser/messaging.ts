// TODO: Wrap chrome.runtime.sendMessage and onMessage here

export async function sendRuntimeMessage<TPayload, TResponse>(
  type: string,
  payload: TPayload
): Promise<TResponse> {
  // TODO: implement wrapped runtime messaging
  void type;
  void payload;
  throw new Error("Not implemented");
}

export function onRuntimeMessage<TPayload, TResponse>(
  type: string,
  handler: (payload: TPayload) => Promise<TResponse>
): () => void {
  // TODO: implement listener registration
  void type;
  void handler;
  return () => {};
}
