import { useState, useEffect } from 'react';

/**
 * Custom React hook to synchronize a state variable with localStorage.
 * Includes fallback logic to handle both JSON structures and raw string values.
 */
export function useLocalStorageState<T>(
  key: string,
  defaultValue: T
): [T, (val: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key);
      if (item === null) return defaultValue;
      
      try {
        return JSON.parse(item) as T;
      } catch {
        // Fallback for raw strings if they were saved without JSON encoding
        return item as unknown as T;
      }
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      const valueToStore = typeof state === 'string' ? state : JSON.stringify(state);
      localStorage.setItem(key, valueToStore);
    } catch (error) {
      console.warn(`Error writing localStorage key "${key}":`, error);
    }
  }, [key, state]);

  return [state, setState];
}
export default useLocalStorageState;
