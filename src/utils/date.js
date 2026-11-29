const pad = (n) => String(n).padStart(2, "0");

export const todayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
export const currentMonthStr = () => todayStr().slice(0, 7);

// সত্যিকারের তারিখ কি না (যেমন 2026-02-31 বাতিল)
export const isValidDateStr = (s) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s))) return false;
    const d = new Date(`${s}T00:00:00`);
    return (
        !Number.isNaN(d.getTime()) &&
        `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` === s
    );
};
export const isValidMonthStr = (s) => /^\d{4}-(0[1-9]|1[0-2])$/.test(String(s));
export const isFutureDateStr = (s) => s > todayStr();
