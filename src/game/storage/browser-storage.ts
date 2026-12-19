import { createSafeStorage, type StorageLike } from './model/safe-storage';

// Binds the safe storage to the browser's localStorage; reading the property itself can throw when storage is blocked.
function backend(): StorageLike | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

export const storage = createSafeStorage(backend());
