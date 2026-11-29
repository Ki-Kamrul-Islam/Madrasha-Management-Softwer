import { STORAGE_PREFIX } from "../constants/storageKeys.js";

/**
 * LocalStorage adapter। Repository শুধু এই interface চেনে: get / set / remove।
 * পরে API ব্যবহার করলে একই interface-এর নতুন adapter বসালেই চলবে।
 */
export const storageAdapter = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
      return true;
    } catch {
      // স্থান ফুরালে বা ব্লক থাকলে false ফেরত দেয়: ভুয়া সফলতা দেখানো হবে না
      return false;
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(STORAGE_PREFIX + key);
      return true;
    } catch {
      return false;
    }
  },
};
