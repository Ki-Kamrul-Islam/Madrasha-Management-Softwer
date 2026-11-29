import { storageAdapter } from "../storage/storageAdapter.js";

const KEY = "session";

export const sessionRepository = {
    get: () => storageAdapter.get(KEY, null),
    set: (session) => storageAdapter.set(KEY, session),
    clear: () => storageAdapter.remove(KEY),
};
