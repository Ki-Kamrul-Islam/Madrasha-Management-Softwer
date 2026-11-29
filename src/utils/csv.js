// Excel-এ বাংলা ঠিক দেখাতে ফাইলের শুরুতে BOM বসানো হয়।
// =, @ বা চিহ্নের পরে অক্ষর দিয়ে শুরু হওয়া মান সূত্র (formula) হিসেবে চলতে পারে, তাই আগে ' বসানো হয়।
const escapeCell = (value) => {
    let s = String(value ?? "");
    if (/^[=@]|^[+\-](?![\d\s])/.test(s)) s = `'${s}`;
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const toCsv = (columns, rows) =>
    [
        columns.map((c) => escapeCell(c.header)).join(","),
        ...rows.map((r) =>
            columns.map((c) => escapeCell(c.value(r))).join(","),
        ),
    ].join("\r\n");

export function downloadCsv(filename, csv) {
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}
