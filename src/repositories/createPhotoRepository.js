import { storageAdapter } from "../storage/storageAdapter.js";

// ছবি আলাদা জায়গায় থাকে, যাতে তালিকা পড়তে ভারী না হয়। key = LocalStorage-এর নাম।
export function createPhotoRepository(key) {
    return {
        async get(ref) {
            return storageAdapter.get(key, {})[ref] ?? null;
        },
        async set(ref, dataUrl) {
            const all = storageAdapter.get(key, {});
            all[ref] = dataUrl;
            if (!storageAdapter.set(key, all))
                throw new Error("Storage write failed");
        },
        async remove(ref) {
            const all = storageAdapter.get(key, {});
            delete all[ref];
            if (!storageAdapter.set(key, all))
                throw new Error("Storage write failed");
        },
    };
}
