import { useState } from "react";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { currentMonthStr } from "../../../utils/date.js";
import { formatDate, formatNumber } from "../../../utils/format.js";
import Card from "../../../components/ui/Card.jsx";
import FormField from "../../../components/ui/FormField.jsx";
import Input from "../../../components/ui/Input.jsx";
import { useEmployeeMonth } from "../hooks/useEmployeeAttendance.js";
import AttendanceBadge from "./AttendanceBadge.jsx";

// প্রোফাইলের "হাজিরা" ট্যাব: একজনের মাসিক হাজিরা (শুধু দেখা)
export default function EmployeeAttendanceTab({ employeeRef }) {
    const { t, lang } = useLanguage();
    const [month, setMonth] = useState(currentMonthStr());
    const { detail, loading, error } = useEmployeeMonth(
        employeeRef,
        month,
        true,
    );

    const counts = detail?.counts;
    const summary =
        counts ?
            [
                ["present", counts.present],
                ["absent", counts.absent],
                ["late", counts.late],
                ["halfDay", counts.half_day],
                ["leave", counts.leave],
            ]
        :   [];

    return (
        <div className="space-y-4">
            <div className="max-w-xs">
                <FormField id="empMonth" label={t("empAttendance.month")}>
                    <Input
                        id="empMonth"
                        type="month"
                        value={month}
                        onChange={(e) => setMonth(e.target.value)}
                    />
                </FormField>
            </div>

            {error ?
                <p
                    role="alert"
                    className="rounded-panel border border-danger p-4 text-sm text-danger"
                >
                    {t("errors.loadFailed")}
                </p>
            : loading || !detail ?
                <div className="h-24 animate-pulse rounded-panel bg-border" />
            :   <>
                    <Card>
                        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-6">
                            {summary.map(([key, value]) => (
                                <div key={key}>
                                    <dt className="text-xs text-text-secondary">
                                        {t(`empAttendance.${key}`)}
                                    </dt>
                                    <dd className="text-xl font-semibold">
                                        {formatNumber(value, lang)}
                                    </dd>
                                </div>
                            ))}
                            <div>
                                <dt className="text-xs text-text-secondary">
                                    {t("empAttendance.rate")}
                                </dt>
                                <dd className="text-xl font-semibold">
                                    {detail.rate === null ?
                                        "—"
                                    :   `${formatNumber(detail.rate, lang)}%`}
                                </dd>
                            </div>
                        </dl>
                        <p className="mt-3 text-xs text-muted">
                            {t("empAttendance.rateHint")}
                        </p>
                    </Card>

                    <Card className="p-0">
                        {detail.days.length === 0 ?
                            <p className="p-6 text-center text-sm text-text-secondary">
                                {t("empAttendance.noRecords")}
                            </p>
                        :   <ul className="divide-y divide-border">
                                {detail.days.map((d) => (
                                    <li
                                        key={d.date}
                                        className="flex flex-wrap items-center gap-3 p-3 text-sm"
                                    >
                                        <span className="w-28 font-medium">
                                            {formatDate(d.date, lang)}
                                        </span>
                                        <AttendanceBadge status={d.status} />
                                        <span className="text-text-secondary">
                                            {[d.checkIn, d.checkOut]
                                                .filter(Boolean)
                                                .join(" – ")}
                                        </span>
                                        <span className="min-w-0 flex-1 truncate text-text-secondary">
                                            {d.remarks}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        }
                    </Card>
                </>
            }
        </div>
    );
}
