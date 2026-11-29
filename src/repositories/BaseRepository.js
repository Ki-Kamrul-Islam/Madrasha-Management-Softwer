import { storageAdapter } from "../storage/storageAdapter.js";
import { generateId } from "../utils/id.js";

/**
 * সব Module-এর Repository এই class extend করবে।
 * নিয়ম: কোনো Record সত্যিকারের মুছে ফেলা হয় না (archive), প্রতিটি পরিবর্তনের ইতিহাস থাকে।
 * sensitiveFields: ইতিহাসের snapshot-এ যে field রাখা হবে না (যেমন passwordHash)।
 */
export class BaseRepository {
    constructor(collection, adapter = storageAdapter) {
        this.collection = collection;
        this.adapter = adapter;
        this.sensitiveFields = [];
    }

    #readAll() {
        return this.adapter.get(this.collection, []);
    }

    #writeAll(items) {
        const ok = this.adapter.set(this.collection, items);
        if (!ok) throw new Error("Storage write failed");
    }

    // ---- Non-mutating (ডেটা বদলায় না) ----
    async getAll({ includeArchived = false } = {}) {
        const items = this.#readAll();
        return includeArchived ? items : items.filter((i) => !i.archivedAt);
    }

    async getById(id) {
        return this.#readAll().find((i) => i.id === id) ?? null;
    }

    // ---- Mutating (ডেটা বদলায়) ----
    async create(data, actor = "system") {
        const now = new Date().toISOString();
        const record = {
            ...data,
            id: generateId(this.collection),
            createdAt: now,
            createdBy: actor,
            updatedAt: now,
            archivedAt: null,
            editHistory: [],
        };
        this.#writeAll([...this.#readAll(), record]);
        return record;
    }

    // options.track = false দিলে editHistory-তে নতুন এন্ট্রি যোগ হয় না (যেমন লগইন-গণনা)।
    async update(id, changes, actor = "system", { track = true } = {}) {
        const items = this.#readAll();
        const index = items.findIndex((i) => i.id === id);
        if (index === -1) throw new Error("Record not found");
        const old = items[index];
        const now = new Date().toISOString();
        const { editHistory, ...snapshot } = old;
        this.sensitiveFields.forEach((field) => delete snapshot[field]);
        const updated = {
            ...old,
            ...changes,
            updatedAt: now,
            updatedBy: actor,
            editHistory:
                track ?
                    [...editHistory, { at: now, by: actor, before: snapshot }]
                :   editHistory,
        };
        items[index] = updated;
        this.#writeAll(items);
        return updated;
    }

    async archive(id, actor = "system") {
        return this.update(
            id,
            { archivedAt: new Date().toISOString(), archivedBy: actor },
            actor,
        );
    }

    async restore(id, actor = "system") {
        return this.update(id, { archivedAt: null }, actor);
    }
}
