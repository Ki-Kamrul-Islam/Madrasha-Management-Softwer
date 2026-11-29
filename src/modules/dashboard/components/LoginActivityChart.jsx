import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useThemeColors } from "../../../hooks/useThemeColors.js";
import { formatWeekday } from "../../../utils/format.js";

export default function LoginActivityChart({ data }) {
    const { t, lang } = useLanguage();
    const colors = useThemeColors();
    const rows = data.map((d) => ({
        day: formatWeekday(d.date, lang),
        success: d.success,
        failed: d.failed,
    }));
    const summary = rows
        .map((r) => `${r.day}: ${r.success}/${r.failed}`)
        .join(", ");

    return (
        <div
            role="img"
            aria-label={`${t("dashboard.loginActivity")}. ${summary}`}
            className="h-64"
        >
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rows} margin={{ left: -16, right: 8 }}>
                    <CartesianGrid
                        stroke={colors.grid}
                        strokeDasharray="3 3"
                        vertical={false}
                    />
                    <XAxis
                        dataKey="day"
                        tick={{ fill: colors.text, fontSize: 12 }}
                        stroke={colors.grid}
                    />
                    <YAxis
                        allowDecimals={false}
                        tick={{ fill: colors.text, fontSize: 12 }}
                        stroke={colors.grid}
                    />
                    <Tooltip
                        cursor={{ fill: colors.grid, opacity: 0.3 }}
                        contentStyle={{
                            background: colors.card,
                            border: `1px solid ${colors.grid}`,
                            borderRadius: 8,
                        }}
                        labelStyle={{ color: colors.textPrimary }}
                    />
                    <Legend
                        wrapperStyle={{ fontSize: 12, color: colors.text }}
                    />
                    <Bar
                        dataKey="success"
                        name={t("dashboard.success")}
                        fill={colors.success}
                        radius={[4, 4, 0, 0]}
                    />
                    <Bar
                        dataKey="failed"
                        name={t("dashboard.failed")}
                        fill={colors.danger}
                        radius={[4, 4, 0, 0]}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
