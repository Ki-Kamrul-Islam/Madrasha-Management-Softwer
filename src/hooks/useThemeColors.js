import { useMemo } from "react";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { themes } from "../theme/index.js";

// Recharts-এর জন্য বর্তমান থিমের রঙ। token সরাসরি theme ফাইল থেকে পড়া হয়,
// তাই থিম বদলালে চার্ট সঙ্গে সঙ্গে নতুন রঙ নেয়।
export function useThemeColors() {
    const { resolved } = useTheme();
    return useMemo(() => {
        const tokens = themes[resolved];
        const rgb = (name) => `rgb(${tokens[name]})`;
        return {
            chart: [1, 2, 3, 4, 5, 6].map((i) => rgb(`chart-${i}`)),
            text: rgb("text-secondary"),
            textPrimary: rgb("text-primary"),
            grid: rgb("border"),
            card: rgb("card"),
            success: rgb("success"),
            danger: rgb("danger"),
        };
    }, [resolved]);
}
