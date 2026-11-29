import { BaseRepository } from "./BaseRepository.js";

class UserRepository extends BaseRepository {
    constructor() {
        super("users");
        this.sensitiveFields = ["passwordHash"];
    }

    // Archive করা ব্যবহারকারীসহ খোঁজে: পুরোনো username আবার ব্যবহার করা যাবে না
    async findByUsername(username) {
        const normalized = String(username).trim().toLowerCase();
        const all = await this.getAll({ includeArchived: true });
        return all.find((u) => u.username === normalized) ?? null;
    }
}

export const userRepository = new UserRepository();
