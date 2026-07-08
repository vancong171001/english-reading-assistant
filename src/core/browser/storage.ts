// TODO: Wrap chrome.storage.local operations here

export const STORAGE_KEYS = {
  VOCAB_ENTRIES: "vocab:entries",
  STATS_DAILY:   "stats:daily",
  STATS_STREAK:  "stats:streak",
  SETTINGS:      "settings",
  FLASHCARD_SESSION: "flashcard:session",
} as const;

export async function get<T>(key: string): Promise<T | null> {
  // TODO: implement chrome.storage.local.get
  void key;
  return null;
}

export async function set<T>(key: string, value: T): Promise<void> {
  // TODO: implement chrome.storage.local.set
  void key;
  void value;
}

export async function remove(key: string): Promise<void> {
  // TODO: implement chrome.storage.local.remove
  void key;
}

export async function getBytesInUse(): Promise<number> {
  // TODO: implement quota checking
  return 0;
}
