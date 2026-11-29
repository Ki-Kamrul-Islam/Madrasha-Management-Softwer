import { useEffect, useMemo, useState } from "react";
import { ATTENDANCE_STATUSES } from "../../../constants/employees.js";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useNotify } from "../../../contexts/NotificationContext.jsx";
import { errorMessage } from "../../../utils/AppError.js";
import { cn } from "../../../utils/cn.js";
import { currentMonthStr, todayStr } from "../../../utils/date.js";
import { formatDateTime, formatNumber } from "../../../utils/format.js";
import Badge from "../../../components/ui/Badge.jsx";
import Button from "../../../components/ui/Button.jsx";
import Card from "../../../components/ui/Card.jsx";
import FormField from "../../../components/ui/FormField.jsx";
import Input from "../../../components/ui/Input.jsx";
import Select from "../../../components/ui/Select.jsx";
import DataTable from "../../../components/common/DataTable.jsx";
import {
    useDayAttendance,
    useMonthSummary,
} from "../hooks/useEmployeeAttendance.js";

const TIMED = ["present", "late", "half_day"];
const cell = "px-3 py-2 align-middle";

function TypeFilter({ value, onChange }) {
    const { t } = useLanguage();
    return (
        <Select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label={t("empAttendance.allTypes")}
            className="w-auto"
        >
            <option value="">{t("empAttendance.allTypes")}</option>
            <option value="teacher">{t("empAttendance.teachers")}</option>
            <option value="staff">{t("empAttendance.staff")}</option>
        </Select>
    );
}

function DailyEntry() {
    const { t, lang } = useLanguage();
    const notify = useNotify();
    const [date, setDate] = useState(todayStr());
    const [type, setType] = useState("");
    const [rows, setRows] = useState({});
    const [saving, setSaving] = useState(false);
    const validDate = date && date <= todayStr() ? date : null;
    const { roster, day, loading, error, save } = useDayAttendance(validDate);

    // সংরক্ষিত হাজিরা থেকে সারির অবস্থা ভরা (তারিখ বা সংরক্ষণের পর)
    useEffect(() => {
        setRows(
            Object.fromEntries(
                Object.entries(day).map(([ref, e]) => [
                    ref,
                    {
                        status: e.status,
                        checkIn: e.checkIn,
                        checkOut: e.checkOut,
                        remarks: e.remarks,
                    },
                ]),
            ),
        );
    }, [day]);

    const visible = useMemo(
        () => roster.filter((r) => !type || r.employeeType === type),
        [roster, type],
    );

    const setRow = (ref, patch) =>
        setRows((r) => ({
            ...r,
            [ref]: {
                status: "",
                checkIn: "",
                checkOut: "",
                remarks: "",
                ...r[ref],
                ...patch,
            },
        }));
    const setStatus = (ref, status) =>
        setRow(
            ref,
            TIMED.includes(status) ?
                { status }
            :   { status, checkIn: "", checkOut: "" },
        );
    const markAllPresent = () =>
        visible.forEach(
            (r) => !rows[r.id]?.status && setStatus(r.id, "present"),
        );

    const submit = async () => {
        const entries = roster
            .filter((r) => rows[r.id]?.status)
            .map((r) => ({ employeeRef: r.id, ...rows[r.id] }));
        if (entries.length === 0)
            return notify.error(t("empAttendance.markFirst"));
        setSaving(true);
        try {
            await save(entries);
            notify.success(t("empAttendance.saved"));
        } catch (err) {
            notify.error(errorMessage(t, err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-end gap-3">
                <div className="w-44">
                    <FormField id="attDate" label={t("empAttendance.date")}>
                        <Input
                            id="attDate"
                            type="date"
                            max={todayStr()}
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                        />
                    </FormField>
                </div>
                <TypeFilter value={type} onChange={setType} />
                <Button
                    variant="outline"
                    onClick={markAllPresent}
                    disabled={!validDate || visible.length === 0}
                >
                    {t("empAttendance.markAllPresent")}
                </Button>
                <Button
                    onClick={submit}
                    disabled={!validDate || saving || roster.length === 0}
                >
                    {t("empAttendance.save")}
                </Button>
            </div>

            {error ?
                <p
                    role="alert"
                    className="rounded-panel border border-danger p-4 text-sm text-danger"
                >
                    {t("errors.loadFailed")}
                </p>
            : loading ?
                <div className="h-40 animate-pulse rounded-panel bg-border" />
            : visible.length === 0 ?
                <Card>
                    <p className="text-center text-sm text-text-secondary">
                        {t("empAttendance.emptyRoster")}
                    </p>
                </Card>
            :   <div className="overflow-x-auto rounded-panel border border-border bg-card">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-border text-text-secondary">
                            <tr>
                                {[
                                    "employees.name",
                                    "empAttendance.status",
                                    "empAttendance.checkIn",
                                    "empAttendance.checkOut",
                                    "empAttendance.remarks",
                                    "empAttendance.recordedBy",
                                ].map((k) => (
                                    <th
                                        key={k}
                                        scope="col"
                                        className={cn(
                                            cell,
                                            "whitespace-nowrap font-medium",
                                        )}
                                    >
                                        {t(k)}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {visible.map((r) => {
                                const row = rows[r.id] ?? {
                                    status: "",
                                    checkIn: "",
                                    checkOut: "",
                                    remarks: "",
                                };
                                const saved = day[r.id];
                                const timed = TIMED.includes(row.status);
                                return (
                                    <tr
                                        key={r.id}
                                        className="border-b border-border last:border-0"
                                    >
                                        <td className={cell}>
                                            <div className="font-medium">
                                                {r.fullName}
                                            </div>
                                            <div className="text-xs text-text-secondary">
                                                {r.employeeId} · {r.designation}
                                            </div>
                                        </td>
                                        <td className={cell}>
                                            <Select
                                                value={row.status}
                                                onChange={(e) =>
                                                    setStatus(
                                                        r.id,
                                                        e.target.value,
                                                    )
                                                }
                                                aria-label={`${t("empAttendance.status")}: ${r.fullName}`}
                                                className="w-36"
                                            >
                                                <option value="">
                                                    {t(
                                                        "empAttendance.notMarked",
                                                    )}
                                                </option>
                                                {ATTENDANCE_STATUSES.map(
                                                    (s) => (
                                                        <option
                                                            key={s}
                                                            value={s}
                                                        >
                                                            {t(
                                                                `empAttendance.status_${s}`,
                                                            )}
                                                        </option>
                                                    ),
                                                )}
                                            </Select>
                                        </td>
                                        <td className={cell}>
                                            <Input
                                                type="time"
                                                value={row.checkIn}
                                                disabled={!timed}
                                                onChange={(e) =>
                                                    setRow(r.id, {
                                                        checkIn: e.target.value,
                                                    })
                                                }
                                                aria-label={`${t("empAttendance.checkIn")}: ${r.fullName}`}
                                                className="w-32"
                                            />
                                        </td>
                                        <td className={cell}>
                                            <Input
                                                type="time"
                                                value={row.checkOut}
                                                disabled={!timed}
                                                onChange={(e) =>
                                                    setRow(r.id, {
                                                        checkOut:
                                                            e.target.value,
                                                    })
                                                }
                                                aria-label={`${t("empAttendance.checkOut")}: ${r.fullName}`}
                                                className="w-32"
                                            />
                                        </td>
                                        <td className={cell}>
                                            <Input
                                                value={row.remarks}
                                                maxLength={200}
                                                onChange={(e) =>
                                                    setRow(r.id, {
                                                        remarks: e.target.value,
                                                    })
                                                }
                                                aria-label={`${t("empAttendance.remarks")}: ${r.fullName}`}
                                                className="min-w-[10rem]"
                                            />
                                        </td>
                                        <td
                                            className={cn(
                                                cell,
                                                "text-xs text-text-secondary",
                                            )}
                                        >
                                            {saved ?
                                                `${saved.byName} · ${formatDateTime(saved.at, lang)}`
                                            :   "—"}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            }
        </div>
    );
}

function MonthlySummary() {
    const { t, lang } = useLanguage();
    const [month, setMonth] = useState(currentMonthStr());
    const [type, setType] = useState("");
    const { rows, loading, error } = useMonthSummary(month || null, type);
    const num = (key) => (r) => String(r.counts[key]).padStart(3, "0");

    const columns = [
        {
            key: "fullName",
            header: t("employees.name"),
            sortValue: (r) => r.fullName,
            render: (r) => (
                <div>
                    <div className="font-medium">{r.fullName}</div>
                    <div className="text-xs text-text-secondary">
                        {r.employeeId}
                    </div>
                </div>
            ),
        },
        ...["present", "absent", "late", "half_day", "leave"].map((key) => ({
            key,
            header: t(`empAttendance.${key === "half_day" ? "halfDay" : key}`),
            sortValue: num(key),
            render: (r) => formatNumber(r.counts[key], lang),
        })),
        {
            key: "marked",
            header: t("empAttendance.marked"),
            sortValue: (r) => String(r.marked).padStart(3, "0"),
            render: (r) => formatNumber(r.marked, lang),
        },
        {
            key: "rate",
            header: t("empAttendance.rate"),
            sortValue: (r) =>
                String(Math.round((r.rate ?? -1) * 10 + 10)).padStart(5, "0"),
            render: (r) =>
                r.rate === null ?
                    "—"
                :   <Badge
                        variant={
                            r.rate >= 90 ? "success"
                            : r.rate < 75 ?
                                "danger"
                            :   "neutral"
                        }
                    >
                        {formatNumber(r.rate, lang)}%
                    </Badge>,
        },
    ];

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-end gap-3">
                <div className="w-44">
                    <FormField id="attMonth" label={t("empAttendance.month")}>
                        <Input
                            id="attMonth"
                            type="month"
                            value={month}
                            onChange={(e) => setMonth(e.target.value)}
                        />
                    </FormField>
                </div>
                <TypeFilter value={type} onChange={setType} />
            </div>
            <DataTable
                columns={columns}
                rows={rows.map((r) => ({ ...r, id: r.employeeRef }))}
                loading={loading}
                error={error}
                searchText={(r) => `${r.fullName} ${r.employeeId}`}
                emptyState={
                    <p className="text-sm text-text-secondary">
                        {t("empAttendance.noRecords")}
                    </p>
                }
            />
            <p className="text-xs text-muted">{t("empAttendance.rateHint")}</p>
        </div>
    );
}

export default function EmployeeAttendancePage() {
    const { t } = useLanguage();
    const [tab, setTab] = useState("daily");
    const tabs = [
        ["daily", t("empAttendance.tabDaily")],
        ["monthly", t("empAttendance.tabMonthly")],
    ];

    return (
        <div className="space-y-5">
            <div>
                <h1 className="text-2xl font-semibold">
                    {t("empAttendance.title")}
                </h1>
                <p className="mt-1 text-text-secondary">
                    {t("empAttendance.subtitle")}
                </p>
            </div>
            <div role="tablist" className="flex gap-1 border-b border-border">
                {tabs.map(([key, label]) => (
                    <button
                        key={key}
                        role="tab"
                        type="button"
                        id={`tab-${key}`}
                        aria-selected={tab === key}
                        aria-controls={`panel-${key}`}
                        onClick={() => setTab(key)}
                        className={cn(
                            "-mb-px border-b-2 px-4 py-2 text-sm font-medium",
                            tab === key ?
                                "border-primary text-primary"
                            :   "border-transparent text-text-secondary hover:text-primary",
                        )}
                    >
                        {label}
                    </button>
                ))}
            </div>
            <div
                role="tabpanel"
                id={`panel-${tab}`}
                aria-labelledby={`tab-${tab}`}
            >
                {tab === "daily" ?
                    <DailyEntry />
                :   <MonthlySummary />}
            </div>
        </div>
    );
}
