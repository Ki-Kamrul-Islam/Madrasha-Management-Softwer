// UI-তে কখনো password hash বা লগইন-লক তথ্য পাঠানো হয় না।
export function sanitizeUser(user) {
    if (!user) return null;
    const { passwordHash, failedAttempts, editHistory, ...safe } = user;
    return safe;
}
