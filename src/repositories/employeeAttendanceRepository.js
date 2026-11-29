import { storageAdapter } from "../storage/storageAdapter.js";

const keyOf = (month) => `employee_attendance_${month}`;

// মাসের গঠন: { "2026-11-29": { [employeeId]: { status, checkIn, checkOut, remarks, by, byName, at } } }
export const employeeAttendanceRepository = {
    async getMonth(month) {
        return storageAdapter.get(keyOf(month), {});
    },
    async saveDay(date, entries) {
        const month = date.slice(0, 7);
        const data = storageAdapter.get(keyOf(month), {});
        data[date] = { ...(data[date] ?? {}), ...entries };
        if (!storageAdapter.set(keyOf(month), data))
            throw new Error("Storage write failed");
    },
};
