import { storageAdapter } from "../storage/storageAdapter.js";

const KEY = "role_permissions";

// শুধু পরিবর্তিত রোলগুলো এখানে থাকে; বাকিগুলো constants/roles.js-এর ডিফল্ট ব্যবহার করে।
export const rolePermissionRepository = {
    async getAll() {
        return storageAdapter.get(KEY, {});
    },
    async set(roleId, permissions, actorId) {
        const all = storageAdapter.get(KEY, {});
        all[roleId] = {
            permissions,
            updatedAt: new Date().toISOString(),
            updatedBy: actorId,
        };
        if (!storageAdapter.set(KEY, all))
            throw new Error("Storage write failed");
    },
    async remove(roleId) {
        const all = storageAdapter.get(KEY, {});
        delete all[roleId];
        if (!storageAdapter.set(KEY, all))
            throw new Error("Storage write failed");
    },
};
