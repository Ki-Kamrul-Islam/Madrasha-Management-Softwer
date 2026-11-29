import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useThemeColors } from "../../../hooks/useThemeColors.js";

export default function UsersByRoleChart({ data }) {
    const { t } = useLanguage();
    const colors = useThemeColors();
    const rows = data.map((d) => ({
        name: t(`roleNames.${d.role}`),
        count: d.count,
    }));
    const summary = rows.map((r) => `${r.name}: ${r.count}`).join(", ");

    return (
        <div
            role="img"
            aria-label={`${t("dashboard.usersByRole")}. ${summary}`}
            style={{ height: Math.max(160, rows.length * 40 + 40) }}
        >
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={rows}
                    layout="vertical"
                    margin={{ left: 8, right: 16 }}
                >
                    <CartesianGrid
                        stroke={colors.grid}
                        strokeDasharray="3 3"
                        horizontal={false}
                    />
                    <XAxis
                        type="number"
                        allowDecimals={false}
                        tick={{ fill: colors.text, fontSize: 12 }}
                        stroke={colors.grid}
                    />
                    <YAxis
                        type="category"
                        dataKey="name"
                        width={130}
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
                        itemStyle={{ color: colors.textPrimary }}
                    />
                    <Bar
                        dataKey="count"
                        fill={colors.chart[0]}
                        radius={[0, 4, 4, 0]}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
