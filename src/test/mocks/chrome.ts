// TODO: Full Mock implementation of chrome.* APIs for unit tests

export const chromeMock = {
  runtime: {
    sendMessage: () => Promise.resolve({ success: true }),
    onMessage: {
      addListener: () => {},
      removeListener: () => {},
    },
  },
  storage: {
    local: {
      get: () => Promise.resolve({}),
      set: () => Promise.resolve(),
      remove: () => Promise.resolve(),
    },
  },
  alarms: {
    create: () => {},
    clear: () => Promise.resolve(true),
    onAlarm: {
      addListener: () => {},
    },
  },
  tabs: {
    query: () => Promise.resolve([]),
    sendMessage: () => Promise.resolve(),
  },
};

// Assign globally for tests
if (typeof globalThis !== "undefined") {
  (globalThis as any).chrome = chromeMock;
}
