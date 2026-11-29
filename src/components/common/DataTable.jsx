import { useMemo, useState } from "react";
import {
    ArrowDown,
    ArrowUp,
    ChevronLeft,
    ChevronRight,
    Search,
} from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import Button from "../ui/Button.jsx";
import Input from "../ui/Input.jsx";

/**
 * columns: [{ key, header, sortValue?, render? }]  (sortValue থাকলে কলাম sort করা যায়)
 * searchText(row): অনুসন্ধানের জন্য টেক্সট। filters: toolbar-এ বসানোর অতিরিক্ত নিয়ন্ত্রণ।
 */
export default function DataTable({
    columns,
    rows,
    loading,
    error,
    searchText,
    filters,
    emptyState,
    pageSize = 10,
}) {
    const { t } = useLanguage();
    const [query, setQuery] = useState("");
    const [sort, setSort] = useState({ key: null, dir: "asc" });
    const [page, setPage] = useState(1);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return q ?
                rows.filter((r) => searchText(r).toLowerCase().includes(q))
            :   rows;
    }, [rows, query, searchText]);

    const sorted = useMemo(() => {
        const col = columns.find((c) => c.key === sort.key);
        if (!col?.sortValue) return filtered;
        return [...filtered].sort((a, b) => {
            const result = String(col.sortValue(a) ?? "").localeCompare(
                String(col.sortValue(b) ?? ""),
                undefined,
                { numeric: true },
            );
            return sort.dir === "asc" ? result : -result;
        });
    }, [filtered, sort, columns]);

    const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
    const current = Math.min(page, pages);
    const visible = sorted.slice((current - 1) * pageSize, current * pageSize);

    const toggleSort = (key) =>
        setSort((s) =>
            s.key === key ?
                { key, dir: s.dir === "asc" ? "desc" : "asc" }
            :   { key, dir: "asc" },
        );

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
                <div className="relative min-w-[12rem] flex-1">
                    <Search
                        size={16}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                        aria-hidden
                    />
                    <Input
                        type="search"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setPage(1);
                        }}
                        placeholder={t("ui.search")}
                        aria-label={t("ui.search")}
                        className="pl-9"
                    />
                </div>
                {filters}
            </div>

            {error ?
                <p
                    role="alert"
                    className="rounded-panel border border-danger p-4 text-sm text-danger"
                >
                    {t("errors.loadFailed")}
                </p>
            :   <div className="overflow-x-auto rounded-panel border border-border bg-card">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-border text-text-secondary">
                            <tr>
                                {columns.map((col) => (
                                    <th
                                        key={col.key}
                                        scope="col"
                                        className="whitespace-nowrap px-4 py-3 font-medium"
                                        aria-sort={
                                            sort.key === col.key ?
                                                sort.dir === "asc" ?
                                                    "ascending"
                                                :   "descending"
                                            :   undefined
                                        }
                                    >
                                        {col.sortValue ?
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    toggleSort(col.key)
                                                }
                                                className="inline-flex items-center gap-1 hover:text-primary"
                                            >
                                                {col.header}
                                                {sort.key === col.key &&
                                                    (sort.dir === "asc" ?
                                                        <ArrowUp
                                                            size={14}
                                                            aria-hidden
                                                        />
                                                    :   <ArrowDown
                                                            size={14}
                                                            aria-hidden
                                                        />)}
                                            </button>
                                        :   col.header}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {loading &&
                                [0, 1, 2].map((i) => (
                                    <tr
                                        key={i}
                                        className="border-b border-border last:border-0"
                                    >
                                        {columns.map((col) => (
                                            <td
                                                key={col.key}
                                                className="px-4 py-3"
                                            >
                                                <div className="h-4 animate-pulse rounded bg-border" />
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            {!loading &&
                                visible.map((row) => (
                                    <tr
                                        key={row.id}
                                        className="border-b border-border last:border-0"
                                    >
                                        {columns.map((col) => (
                                            <td
                                                key={col.key}
                                                className="px-4 py-3 align-middle"
                                            >
                                                {col.render ?
                                                    col.render(row)
                                                :   row[col.key]}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                    {!loading && rows.length === 0 && (
                        <div className="p-8 text-center">{emptyState}</div>
                    )}
                    {!loading && rows.length > 0 && filtered.length === 0 && (
                        <p className="p-8 text-center text-sm text-text-secondary">
                            {t("ui.noMatch")}
                        </p>
                    )}
                </div>
            }

            {!loading && !error && sorted.length > pageSize && (
                <div className="flex items-center justify-end gap-2 text-sm">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(current - 1)}
                        disabled={current <= 1}
                        aria-label={t("ui.previous")}
                    >
                        <ChevronLeft size={16} />
                    </Button>
                    <span>
                        {t("ui.page")} {current} {t("ui.of")} {pages}
                    </span>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(current + 1)}
                        disabled={current >= pages}
                        aria-label={t("ui.next")}
                    >
                        <ChevronRight size={16} />
                    </Button>
                </div>
            )}
        </div>
    );
}
