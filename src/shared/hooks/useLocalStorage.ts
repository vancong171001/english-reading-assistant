import { useState } from "react";

export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((val: T) => T)) => void] {
  // TODO: implement localStorage wrapper hook
  void key;
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  
  const setValue = (value: T | ((val: T) => T)) => {
    // TODO: implement set
    setStoredValue(value as T);
  };

  return [storedValue, setValue];
}
