import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import Badge from "../../../components/ui/Badge.jsx";

const variant = {
    present: "success",
    late: "neutral",
    half_day: "neutral",
    leave: "neutral",
    absent: "danger",
};

export default function AttendanceBadge({ status }) {
    const { t } = useLanguage();
    return (
        <Badge variant={variant[status]}>
            {t(`empAttendance.status_${status}`)}
        </Badge>
    );
}
